import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppState, SanityAction } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { TRANSLATIONS } from '../constants';

interface HibernationProps {
  dispatch: React.Dispatch<SanityAction>;
}

const Hibernation: React.FC<HibernationProps> = ({ dispatch }) => {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [charge, setCharge] = useState(0);
  const { language } = useLanguage();
  const t = TRANSLATIONS[language];

  // Particle System for "Petting"
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles: {x: number, y: number, life: number}[] = [];

    const handleTouch = (e: TouchEvent | MouseEvent) => {
      let x, y;
      if (e instanceof TouchEvent) {
        x = e.touches[0].clientX;
        y = e.touches[0].clientY;
      } else {
        x = e.clientX;
        y = e.clientY;
      }
      
      // Add particles
      for(let i=0; i<3; i++) {
        particles.push({x, y, life: 1.0});
      }
      
      // Heal mechanic
      setCharge(prev => Math.min(100, prev + 0.5));
      if (navigator.vibrate) navigator.vibrate(5);
    };

    canvas.addEventListener('mousemove', handleTouch);
    canvas.addEventListener('touchmove', handleTouch);

    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#fff';
      particles.forEach((p, i) => {
        p.life -= 0.02;
        p.y -= 1; // float up
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2 + Math.random()*2, 0, Math.PI*2);
        ctx.fill();
      });

      particles = particles.filter(p => p.life > 0);
      requestAnimationFrame(animate);
    };
    animate();

    return () => {
      canvas.removeEventListener('mousemove', handleTouch);
      canvas.removeEventListener('touchmove', handleTouch);
    };
  }, []);

  // Auto recovery check
  const handleReboot = () => {
    dispatch({ type: 'HEAL', amount: 30 }); // Restore 30%
    navigate('/');
  };

  return (
    <div className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center transition-colors duration-1000">
      <canvas ref={canvasRef} className="absolute inset-0 z-0 opacity-50" />
      
      <div className="z-10 text-center space-y-8 p-6 max-w-md">
        <div className="font-display text-red-900 text-2xl tracking-widest animate-pulse">
          {t.hibernate_title}
        </div>
        
        <p className="font-body text-gray-500 text-sm leading-relaxed whitespace-pre-line">
          {t.hibernate_desc}
        </p>

        <div className="w-full bg-gray-900 h-1 mt-8 rounded-full overflow-hidden">
          <div 
            className="h-full bg-white shadow-[0_0_10px_white] transition-all duration-100" 
            style={{ width: `${charge}%` }}
          />
        </div>

        {charge >= 100 && (
          <button 
            onClick={handleReboot}
            className="bg-white text-black font-display text-sm py-4 px-8 rounded-full animate-bounce hover:bg-gray-200 transition"
          >
            {t.reboot_btn}
          </button>
        )}
      </div>
    </div>
  );
};

export default Hibernation;