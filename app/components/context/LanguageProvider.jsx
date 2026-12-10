"use client";
import { useSyncExternalStore } from "react";
import { LanguageContext } from "./LanguageContext";

const STORAGE_KEY = "language";
const DEFAULT_LANGUAGE = "spanish";
const listeners = new Set();
let currentLanguage = null;

function getStoredLanguage() {
  if (typeof window === "undefined") {
    return DEFAULT_LANGUAGE;
  }
  if (currentLanguage !== null) {
    return currentLanguage;
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved || DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function subscribe(callback) {
  listeners.add(callback);
  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      currentLanguage = event.newValue || DEFAULT_LANGUAGE;
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getServerSnapshot() {
  return DEFAULT_LANGUAGE;
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function LanguageProvider({ children }) {
  const language = useSyncExternalStore(
    subscribe,
    getStoredLanguage,
    getServerSnapshot,
  );

  const setLanguage = (lan) => {
    currentLanguage = lan || DEFAULT_LANGUAGE;
    notifyListeners();
  };

  const saveLan = (lan) => {
    const nextLan = lan || DEFAULT_LANGUAGE;
    currentLanguage = nextLan;
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLan);
    } catch {
      // Ignore storage errors
    }
    notifyListeners();
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, saveLan }}>
      {children}
    </LanguageContext.Provider>
  );
}
