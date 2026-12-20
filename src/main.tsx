import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { institutionTitle } from './lib/institution';
import { authService } from './services';

document.title = institutionTitle();

// Initialize authentication state listener
authService.initialize();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// rebuild trigger
