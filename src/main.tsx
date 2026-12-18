import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof document !== 'undefined') {
  document.documentElement.classList.remove('dark');
  try {
    window.localStorage.removeItem('kust_ucms_theme');
  } catch {
    // Ignore storage errors
  }
}

createRoot(document.getElementById('root')!).render(<App />);
