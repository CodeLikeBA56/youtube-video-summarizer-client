import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './store/store';
import Sidebar from './components/Sidebar';
import './index.css';

/**
 * DEV MODE ENTRY POINT
 * ─────────────────────
 * When running `npm run dev`, this file is used (via index.html → main.tsx).
 * The Sidebar is rendered directly into the browser window so you can design 
 * and iterate without loading the extension into Chrome.
 *
 * In production (Chrome Extension), the entry point is `src/content.tsx` which
 * injects the Sidebar into a Shadow DOM on the host page.
 */
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        {/*
          Dev-only host container: light grey background so the white sidebar
          card is visible. In the extension the host page's background shows.
        */}
        <div className="relative min-h-screen bg-gray-200">
          <Sidebar />
        </div>
      </PersistGate>
    </Provider>
  </React.StrictMode>
);
