import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// Punto de entrada: React monta la aplicación en el elemento #root.
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
