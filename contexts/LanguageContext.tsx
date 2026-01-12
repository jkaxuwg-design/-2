import React, { createContext, useState, useContext, ReactNode } from 'react';

export type Language = 'cn' | 'en';

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Simple dictionary implementation will be passed from constants or handled here. 
// For better separation, we will import TRANSLATIONS from constants in the consumer, 
// or simpler: just manage state here.
export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('cn');

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'cn' ? 'en' : 'cn');
  };

  // Placeholder t function, actual translation lookup happens in components or via a helper
  const t = (key: string) => key; 

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};