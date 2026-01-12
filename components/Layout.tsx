
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Radio, Home as HomeIcon, Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { TRANSLATIONS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  san: number;
  isBerserk: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { language, toggleLanguage } = useLanguage();
  const t = TRANSLATIONS[language];

  return (
    <div className="min-h-screen w-full relative bg-bgMain text-nuclear overflow-hidden font-heavy">
      {/* Language Toggle (Floating Top Right) */}
      <button 
        onClick={toggleLanguage}
        className="fixed top-8 right-8 z-50 bg-white/5 backdrop-blur-md border border-white/10 p-3 rounded-full active:scale-95 transition-all hover:bg-white/20 flex items-center gap-2"
      >
        <Globe size={20} />
        <span className="font-display text-[10px] font-bold">
          {language.toUpperCase()}
        </span>
      </button>

      {/* Content */}
      <main className="h-full w-full">
        {children}
      </main>

      {/* Bottom Nav: Low Profile */}
      <nav className="fixed bottom-0 left-0 w-full h-16 bg-black/80 backdrop-blur-xl border-t border-white/5 flex justify-around items-center z-[100] pb-2 px-10">
        <NavLink 
          to="/" 
          className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-nuclear scale-110' : 'text-white/20'}`}
        >
          <HomeIcon size={20} strokeWidth={3} />
          <span className="text-[8px] font-display uppercase tracking-widest">{t.nav_home}</span>
        </NavLink>
        
        <NavLink 
          to="/resonance" 
          className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-hazard scale-110' : 'text-white/20'}`}
        >
          <Radio size={20} strokeWidth={3} />
          <span className="text-[8px] font-display uppercase tracking-widest">{t.nav_field}</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default Layout;
