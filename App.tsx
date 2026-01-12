import React, { useReducer, useEffect } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Resonance from './pages/Resonance';
import Hibernation from './pages/Hibernation';
import { AppState, SanityAction, MAX_SAN, HIBERNATE_THRESHOLD } from './types';
import { LanguageProvider } from './contexts/LanguageContext';

// Reducer for game state
const initialState: AppState = {
  san: 80,
  maxSan: MAX_SAN,
  isHibernating: false,
  berserkerMode: false,
  combo: 0,
};

function appReducer(state: AppState, action: SanityAction): AppState {
  switch (action.type) {
    case 'DAMAGE':
      const newSan = state.san - action.amount;
      return { ...state, san: newSan };
    case 'HEAL':
      return { ...state, san: Math.min(state.maxSan, state.san + action.amount) };
    case 'BERSERK_START':
      return { ...state, berserkerMode: true };
    case 'BERSERK_END':
      return { ...state, berserkerMode: false };
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

// Router Wrapper to handle navigation logic inside Router context
const AppContent: React.FC = () => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const navigate = useNavigate();
  const location = useLocation();

  // Watch for Hibernation Trigger
  useEffect(() => {
    if (state.san <= HIBERNATE_THRESHOLD && location.pathname !== '/hibernation') {
      navigate('/hibernation');
    }
  }, [state.san, navigate, location.pathname]);

  return (
    <Routes>
      <Route path="/" element={
        <Layout san={state.san} isBerserk={state.berserkerMode}>
          <Home dispatch={dispatch} isBerserk={state.berserkerMode} />
        </Layout>
      } />
      <Route path="/resonance" element={
        <Layout san={state.san} isBerserk={state.berserkerMode}>
          <Resonance />
        </Layout>
      } />
      <Route path="/hibernation" element={
        <Hibernation dispatch={dispatch} />
      } />
    </Routes>
  );
};

export default function App() {
  return (
    <HashRouter>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </HashRouter>
  );
}