import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './store/store';
import Sidebar from './components/Sidebar';
// Important: we need to inject our Tailwind CSS into the shadow DOM
// @ts-ignore - Vite specific string import
import tailwindStyles from './index.css?inline';

// Create a container element that will host our shadow DOM
const container = document.createElement('div');
container.id = 'youtube-summary-extension-root';
// Make sure the container stays above all other elements
container.style.position = 'fixed';
container.style.top = '0';
container.style.right = '0';
container.style.zIndex = '2147483647'; // Maximum z-index
document.body.appendChild(container);

// Attach a shadow DOM to the container
const shadowRoot = container.attachShadow({ mode: 'open' });

// Add Tailwind styles to the shadow DOM
const styleElement = document.createElement('style');
styleElement.textContent = tailwindStyles;
shadowRoot.appendChild(styleElement);

// Create the mount point for React inside the shadow DOM
const reactRoot = document.createElement('div');
reactRoot.id = 'react-root';
reactRoot.style.height = '100vh';
reactRoot.style.pointerEvents = 'none'; // Let clicks pass through to host page when closed
shadowRoot.appendChild(reactRoot);

const root = createRoot(reactRoot);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <Sidebar />
      </PersistGate>
    </Provider>
  </React.StrictMode>
);