import React from 'react';
import { Toaster } from 'react-hot-toast';
import { ThemeModeProvider } from './theme/ThemeContext';
import { AppProvider } from './components/AppContext';
import AppRouter from './router';
import './App.css';

export default function App() {
  return (
    <ThemeModeProvider>
      <AppProvider>
        <AppRouter />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: { background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--hairline)' },
            success: { iconTheme: { primary: 'var(--action)', secondary: 'var(--on-action)' } },
          }}
        />
      </AppProvider>
    </ThemeModeProvider>
  );
}
