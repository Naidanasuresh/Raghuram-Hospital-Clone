import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext';
import { RouterProvider } from './context/RouterContext';
import { seedDemoData } from './services/portal/seed';
import { runMigrations } from './services/portal/migrations';
import './index.css';

runMigrations();
seedDemoData().catch((err) => console.error('Demo data seeding failed', err));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <RouterProvider>
        <App />
      </RouterProvider>
    </ThemeProvider>
  </React.StrictMode>
);
