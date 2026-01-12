import React, { useState, useEffect } from 'react';
import * as d3 from 'd3';
import { useLanguage } from '../contexts/LanguageContext';
import { TRANSLATIONS } from '../constants';

const Resonance: React.FC = () => {
  const [count, setCount] = useState(12403); // Fake global start
  const [messages, setMessages] = useState<{id: number, text: string, x: number, y: number}[]>([]);
  const { language } = useLanguage();
  const t = TRANSLATIONS[language];

  const handleHit = (e: React.MouseEvent | React.TouchEvent) => {
    // Haptic
    if (navigator.vibrate) navigator.vibrate(60);
    
    setCount(prev => prev + 1);

    // Visual pop
    const x = 'clientX' in e ? e.clientX : e.touches[0].clientX;
    const y = 'clientY' in e ? e.clientY : e.touches[0].clientY;

    const msgs = ["+1", "Pain", "Resonate", "Same", "Tired"];
    const text = msgs[Math.floor(Math.random() * msgs.length)];

    const id = Date.now();
    setMessages(prev => [...prev, { id, text, x, y }]);
    
    // Cleanup
    setTimeout(() => {
      setMessages(prev => prev.filter(m => m.id !== id));
    }, 1000);
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-20" 
           style={{ backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)', backgroundSize: '20px 20px' }} 
      />

      <div className="z-10 text-center mb-10">
        <h2 className="font-display text-accentChill text-3xl mb-2">{count.toLocaleString()}</h2>
        <p className="font-body text-gray-400 text-xs tracking-widest uppercase">{t.resonance_title}</p>
      </div>

      {/* The Soft Body Target */}
      <div 
        className="w-64 h-64 rounded-full bg-gradient-to-br from-accentChill/20 to-accentRage/20 backdrop-blur-md border border-white/10 shadow-[0_0_50px_rgba(0,255,255,0.1)] flex items-center justify-center cursor-pointer active:scale-95 transition-transform duration-75 relative"
        onClick={handleHit}
      >
        <div className="absolute inset-0 rounded-full animate-pulse-fast bg-white/5" />
        <span className="font-display text-white/50 text-xl pointer-events-none">{t.hit_me}</span>
      </div>

      <div className="absolute bottom-8 text-center px-6">
        <p className="font-body text-gray-500 text-xs">{t.target_day}: #UNPAID_OVERTIME</p>
      </div>

      {/* Popups */}
      {messages.map(m => (
        <div 
          key={m.id}
          className="absolute text-white font-bold font-display text-sm pointer-events-none animate-float"
          style={{ top: m.y - 50, left: m.x }}
        >
          {m.text}
        </div>
      ))}
    </div>
  );
};

export default Resonance;