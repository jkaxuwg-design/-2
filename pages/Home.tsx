
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Tag, SanityAction } from '../types';
import { TAGS, TRANSLATIONS } from '../constants';
import PhysicsTags from '../components/PhysicsTags';
import { generateRoast } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';
import { Delete, ArrowLeft, Skull, TriangleAlert, Crosshair } from 'lucide-react';

interface HomeProps {
  dispatch: React.Dispatch<SanityAction>;
  isBerserk: boolean;
}

// Projectile flying into Z-space
interface Projectile {
  id: number;
  text: string;
}

// Impact spark
interface Spark {
  id: number;
  color: string;
  angle: number;
}

const Home: React.FC<HomeProps> = ({ dispatch, isBerserk }) => {
  const [input, setInput] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [currentRoast, setCurrentRoast] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  
  // Visual State
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [targetState, setTargetState] = useState<'IDLE' | 'HURT'>('IDLE');
  const [isMuzzleFlashing, setIsMuzzleFlashing] = useState(false);
  const [sanityValue, setSanityValue] = useState(82);

  const inputRef = useRef<HTMLInputElement>(null);
  const lastHitTimeRef = useRef<number>(0);
  
  // Accumulate text for AI context
  const pendingInputRef = useRef<string>('');
  const aiTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { language } = useLanguage();
  const t = TRANSLATIONS[language];

  // --- GAME LOOP & ANIMATION CLEANUP ---
  useEffect(() => {
    const interval = setInterval(() => {
      // Recover Target State
      if (Date.now() - lastHitTimeRef.current > 300 && targetState === 'HURT') {
        setTargetState('IDLE');
      }
    }, 100);
    return () => clearInterval(interval);
  }, [targetState]);

  const calculateFontSize = useCallback((text: string) => {
    const len = text.length || 1;
    const base = window.innerWidth * 0.9; // Base width
    if (len === 0) return 32;
    if (len < 5) return 64; 
    if (len < 10) return 40;
    return Math.max(24, base / (len * 0.6));
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  const handleScreenClick = () => {
    if (!currentRoast) {
        inputRef.current?.focus();
    }
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentRoast(null);
    setInput('');
    setCombo(0);
    setTargetState('IDLE');
  };

  // --- FIRE MECHANIC ---
  const fire = (payloadText: string) => {
    const textToFire = payloadText.trim();
    if (!textToFire) return;

    // 1. Visual Feedback
    setIsMuzzleFlashing(true);
    setTimeout(() => setIsMuzzleFlashing(false), 50);
    if (navigator.vibrate) navigator.vibrate(30);

    // 2. Spawn Projectile (Visual only)
    const newProjectile = { id: Date.now() + Math.random(), text: textToFire };
    setProjectiles(prev => [...prev, newProjectile]);

    // 3. Game Logic
    setCombo(prev => prev + 1);
    dispatch({ type: 'DAMAGE', amount: 1 });
    setSanityValue(prev => Math.max(0, prev - 1));

    // 4. Queue AI Logic
    pendingInputRef.current += " " + textToFire;
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    
    // Trigger AI after 1.5s of silence
    aiTimeoutRef.current = setTimeout(() => {
        triggerAIResponse(pendingInputRef.current);
        pendingInputRef.current = '';
    }, 1200);

    // 5. Clear Input for next shot
    setInput('');
  };

  const onProjectileHit = (id: number) => {
    setProjectiles(prev => prev.filter(p => p.id !== id));
    setTargetState('HURT');
    lastHitTimeRef.current = Date.now();

    // Spawn Sparks
    const newSpark = { 
        id: Date.now() + Math.random(), 
        color: Math.random() > 0.5 ? '#FF2A00' : '#00FFFF',
        angle: Math.random() * 360
    };
    setSparks(prev => [...prev, newSpark]);
    setTimeout(() => {
        setSparks(prev => prev.filter(s => s.id !== newSpark.id));
    }, 300);
  };

  const triggerAIResponse = async (fullInput: string) => {
    // Only fetch if we have enough context
    if (fullInput.length < 2) return;
    try {
        const roast = await generateRoast(fullInput);
        setCurrentRoast(roast);
        setSanityValue(prev => Math.max(0, prev - 10));
        setCombo(0);
        if (navigator.vibrate) navigator.vibrate([50, 100, 50]);
    } catch (e) {
        console.error(e);
    }
  };

  // --- UI RENDERERS ---

  return (
    <div 
      className={`fixed inset-0 flex flex-col bg-bgMain text-nuclear overflow-hidden perspective-container cursor-crosshair select-none`}
      onClick={handleScreenClick}
    >
      {/* 1. HEADER HUD */}
      <header className="fixed top-0 left-0 w-full p-6 z-[60] flex justify-between items-start pointer-events-none mix-blend-difference">
        <div>
            <div className="text-6xl font-display leading-none tracking-tighter">
            {sanityValue}%
            </div>
            <div className="text-[10px] tracking-[0.4em] text-hazard uppercase animate-pulse mt-2">
            Sanity Critical
            </div>
        </div>
        {combo > 1 && (
            <div className="text-right">
                <div className="text-4xl font-display text-hazard italic font-black animate-bounce">
                    x{combo}
                </div>
                <div className="text-[8px] tracking-widest uppercase text-white/50">Combo</div>
            </div>
        )}
      </header>

      {/* 2. BACK BUTTON (Only when Boss Speaks) */}
      {currentRoast && (
        <div className="absolute top-32 left-8 z-[80]">
          <button 
            onClick={handleReset}
            className="flex items-center gap-2 text-white/50 hover:text-white font-display text-[10px] uppercase tracking-widest transition-colors bg-black/40 backdrop-blur-sm px-4 py-3 border border-white/10 rounded-full"
          >
            <ArrowLeft size={12} />
            {t.back}
          </button>
        </div>
      )}

      {/* 3. 3D SCENE (DEPTH LAYER) */}
      <div className="absolute inset-0 flex items-center justify-center preserve-3d z-0">
        
        {/* THE BOSS TARGET */}
        <div 
          className={`
            relative flex flex-col items-center justify-center transition-transform duration-200 ease-out
            ${targetState === 'HURT' ? 'scale-95' : 'scale-100 animate-boss-float'}
          `}
          style={{ 
             transform: currentRoast ? 'scale(1.1)' : 'scale(0.9)',
             filter: targetState === 'HURT' ? 'brightness(1.5) contrast(1.2)' : 'brightness(0.8)'
          }} 
        >
            {/* Boss Circle */}
            <div className={`
                 w-56 h-56 md:w-72 md:h-72 border-2 rounded-full flex items-center justify-center transition-colors duration-100
                 ${targetState === 'HURT' ? 'border-hazard bg-hazard/10' : 'border-white/10 bg-black/50'}
                 backdrop-blur-sm
            `}>
                <div className={`transition-colors duration-100 ${targetState === 'HURT' ? 'text-hazard' : 'text-white/10'}`}>
                   {currentRoast ? <TriangleAlert size={80} /> : <Skull size={80} />}
                </div>

                {/* Rotating Reticle */}
                <div className="absolute inset-0 border border-dashed border-white/20 rounded-full animate-[spin_10s_linear_infinite]" />
                <div className="absolute inset-4 border border-white/5 rounded-full animate-[spin_5s_linear_infinite_reverse]" />
            </div>

            {/* Boss Speech Overlay */}
            {currentRoast && (
                <div className="absolute inset-0 flex items-center justify-center w-[120vw] z-50 pointer-events-none">
                    <h1 className="text-4xl md:text-5xl font-black text-center leading-tight tracking-tighter text-white drop-shadow-[0_0_30px_rgba(255,0,0,0.6)] animate-slam px-4 break-words max-w-2xl bg-black/60 p-4 backdrop-blur-sm">
                        "{currentRoast}"
                    </h1>
                </div>
            )}

            {/* Impact Sparks */}
            {sparks.map(s => (
                <div 
                    key={s.id} 
                    className="absolute w-full h-full flex items-center justify-center pointer-events-none"
                    style={{ transform: `rotate(${s.angle}deg)` }}
                >
                    <div className="w-40 h-1 bg-gradient-to-r from-transparent via-hazard to-transparent animate-spark-explode opacity-0" />
                </div>
            ))}
        </div>

        {/* PROJECTILES (Visuals flying INTO screen) */}
        {projectiles.map(p => (
            <div 
                key={p.id}
                className="absolute top-1/2 left-1/2 pointer-events-none whitespace-nowrap"
            >
                <div 
                  className="font-black text-4xl text-transparent bg-clip-text bg-gradient-to-t from-cyan-400 to-white animate-tracer-depth"
                  onAnimationEnd={() => onProjectileHit(p.id)}
                >
                    {p.text}
                </div>
            </div>
        ))}
      </div>

      {/* 4. FOREGROUND HUD (INPUT) */}
      <div className={`absolute inset-0 flex flex-col items-center justify-center z-40 pointer-events-none transition-transform duration-75 ${isMuzzleFlashing ? 'scale-[1.02]' : 'scale-100'}`}>
         
         {/* Muzzle Flash Overlay */}
         {isMuzzleFlashing && (
            <div className="absolute w-[100vw] h-[100vw] bg-radial-gradient from-white/10 to-transparent animate-muzzle-flash pointer-events-none mix-blend-overlay" />
         )}

         {/* Center Input Field */}
         <div className="relative w-full px-8 pointer-events-auto flex flex-col items-center">
             {/* Reticle Lines */}
             <div className="absolute inset-0 pointer-events-none opacity-20 flex items-center justify-center">
                 <div className="w-[1px] h-20 bg-white/50"></div>
                 <div className="h-[1px] w-20 bg-white/50 absolute"></div>
             </div>

             <div 
                className={`full-bleed-text text-center font-heavy text-white transition-opacity duration-100 ${projectiles.length > 0 ? 'opacity-0' : 'opacity-100'}`}
                style={{ 
                    fontSize: `${calculateFontSize(input)}px`,
                    textShadow: '0 0 20px rgba(0,0,0,0.8)'
                }}
             >
                {input ? input : (
                    !currentRoast && (
                        <div className="flex flex-col items-center gap-4 opacity-30">
                            <Crosshair size={32} />
                            <span className="text-sm font-display tracking-[0.3em] uppercase">{t.placeholder}</span>
                        </div>
                    )
                )}
                {isFocused && <span className="animate-blink ml-1 text-hazard">_</span>}
             </div>
         </div>
      </div>

      {/* 5. BOTTOM CONTROLS */}
      <div className="fixed bottom-0 left-0 w-full p-6 pb-8 z-50 flex flex-col items-center gap-6 bg-gradient-to-t from-black via-black/80 to-transparent">
         
         {/* Physics Tags (Ammo) */}
         {!currentRoast && !input && (
             <div className="w-full h-24 relative opacity-60 mask-image-gradient">
                <PhysicsTags tags={TAGS} onTagSelect={(label) => fire(label)} />
             </div>
         )}

         {/* FIRE BUTTON */}
         <button
            onClick={(e) => { e.stopPropagation(); fire(input); }}
            className={`
                w-full max-w-md h-16 border border-white/20 bg-black/50 backdrop-blur-md
                flex items-center justify-center gap-3 transition-all duration-100
                active:scale-95 active:bg-hazard active:border-hazard group
                ${input ? 'border-hazard/50 shadow-[0_0_30px_rgba(255,42,0,0.2)]' : 'opacity-50 grayscale'}
            `}
         >
             <div className="w-2 h-2 bg-hazard rounded-full animate-ping group-active:bg-black" />
             <span className="font-display font-black text-xl tracking-[0.2em] group-active:text-black">
                 {input ? "FIRE" : "READY"}
             </span>
             <div className="w-2 h-2 bg-hazard rounded-full animate-ping group-active:bg-black" />
         </button>
      </div>

      {/* Hidden Real Input */}
      <input 
        ref={inputRef}
        type="text" 
        value={input} 
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onChange={handleInputChange}
        className="fixed top-0 left-0 opacity-0 pointer-events-none"
        autoComplete="off"
      />
    </div>
  );
};

export default Home;
