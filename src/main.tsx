import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { SessionProvider } from './contexts/SessionContext.tsx';

// Suppress ResizeObserver loop limit exceeded error
const resizeObserverError = 'ResizeObserver loop completed with undelivered notifications.';
window.addEventListener('error', (e) => {
  if (e.message === resizeObserverError || e.message === 'ResizeObserver loop limit exceeded') {
    if (e.stopImmediatePropagation) {
      e.stopImmediatePropagation();
    }
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SessionProvider>
      <App />
    </SessionProvider>
  </StrictMode>,
);
