import authReducer from './features/AuthReducer';
import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import { getStorageItem, setStorageItem, removeStorageItem } from '../lib/storage';

// 1. Define a custom storage engine for redux-persist.
// This acts as a bridge so redux-persist can save state in Chrome extension storage
const customStorage = {
  getItem: getStorageItem,
  setItem: setStorageItem,
  removeItem: removeStorageItem,
};

// 2. Setup the configuration object for redux-persist
const persistConfig = {
  key: 'auth', // The top-level key under which the state will be persisted
  storage: customStorage, // Specify the custom cross-environment storage we created
  // whitelist: ['user', 'isAuthenticated', 'accessToken', 'refreshToken'] // Optionally narrow down what gets saved
};

// 3. Wrap our original auth reducer with the persistReducer to enable state saving
const persistedAuthReducer = persistReducer(persistConfig, authReducer);

export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer, // 4. Use the persisted reducer in the store
  },
  // 5. Ignore serializability warnings for redux-persist internal actions
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

// 6. Create a persistor that will be used in the main entry point to delay rendering until state is restored
export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;