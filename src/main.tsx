import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { installSakugaDirector } from './data/sakugaDirector';
import './styles/brand.css';

installSakugaDirector();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
