import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

/**
 * Reveal display type only after the self-hosted faces are ready, so headings
 * never flash in a fallback face and then jump. The inline script in
 * index.html has a safety timeout in case this never runs.
 */
async function openFontGate() {
  const root = document.documentElement;
  try {
    if (document.fonts && typeof document.fonts.load === 'function') {
      await Promise.all([
        document.fonts.load('700 1rem "Bricolage Grotesque"'),
        document.fonts.load('400 1rem "DM Sans"'),
      ]);
      await document.fonts.ready;
    }
  } catch {
    // Fallback faces are fine; never hold the interface hostage to a font.
  } finally {
    if (typeof window.__novaRevealFonts === 'function') {
      window.__novaRevealFonts();
    } else {
      root.classList.remove('fonts-pending');
      root.classList.add('fonts-ready');
    }
  }
}

openFontGate();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
