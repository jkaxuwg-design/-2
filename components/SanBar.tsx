import React, { useEffect, useState } from 'react';
import { MAX_SAN } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { TRANSLATIONS } from '../constants';

interface SanBarProps {
  current: number;
  isBerserk: boolean;
}

const SanBar: React.FC<SanBarProps> = ({ current, isBerserk }) => {
  const [shake, setShake] = useState(false);
  const percentage = Math.max(0, Math.min(100, (current / MAX_SAN) * 100));
  const { language } = useLanguage();
  const t = TRANSLATIONS[language];

  // Visual feedback on damage
  useEffect(() => {
    setShake(true);
    const t = setTimeout(() => setShake(false), 200);
    return () => clearTimeout(t);
  }, [current]);

  const barColor = isBerserk 
    ? 'bg-blue-500 shadow-[0_0_20px_#3b82f6]' 
    : percentage < 30 
      ? 'bg-red-600 shadow-[0_0_15px_#dc2626] animate-pulse-fast' 
      : 'bg-green-500 shadow-[0_0_10px_#22c55e]';

  return (
    <div className={`fixed top-4 left-4 z-50 flex flex-col gap-1 select-none ${shake ? 'animate-shake' : ''}`}>
      <div className="flex items-center gap-2">
        <span className="font-display text-xs text-white/80 tracking-widest">
          {t.san_label}
        </span>
        <span className="font-display text-lg font-bold text-white">
          {Math.floor(current)}/{MAX_SAN}
        </span>
      </div>
      
      {/* Liquid Container */}
      <div className="w-32 md:w-48 h-4 bg-gray-900/50 backdrop-blur-sm rounded-full border border-white/20 overflow-hidden relative">
        <div 
          className={`h-full transition-all duration-300 ease-out rounded-full ${barColor}`}
          style={{ width: `${percentage}%` }}
        >
          {/* Bubble effects inside the bar */}
          <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-b from-white/20 to-transparent"></div>
        </div>
        
        {isBerserk && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] font-display font-black text-white animate-pulse">{t.shield_on}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SanBar;