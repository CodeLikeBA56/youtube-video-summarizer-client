/// <reference types="chrome" />

// A storage utility to gracefully switch between Chrome Extension storage and local storage.
// This ensures that the application will work correctly both when testing locally via Vite 
// and when running injected as a Chrome content script.

export const getStorageItem = async (key: string): Promise<string | null> => {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    const data = await chrome.storage.local.get(key);
    return (data[key] as string) ?? null;
  }
  return localStorage.getItem(key);
};

export const setStorageItem = async (key: string, value: string): Promise<void> => {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    await chrome.storage.local.set({ [key]: value });
    return;
  }
  localStorage.setItem(key, value);
};

export const removeStorageItem = async (key: string): Promise<void> => {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    await chrome.storage.local.remove(key);
    return;
  }
  localStorage.removeItem(key);
};
