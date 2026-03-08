"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { NextIntlClientProvider, type IntlError } from "next-intl";

// Import translations
import enMessages from "@/locales/en.json";
import esMessages from "@/locales/es.json";

export type Locale = "en" | "es";

const messages: Record<Locale, typeof enMessages> = {
  en: enMessages,
  es: esMessages,
};

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = "blitzs-language";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [isInitialized, setIsInitialized] = useState(false);

  // Load saved language preference on mount
  useEffect(() => {
    const savedLocale = localStorage.getItem(STORAGE_KEY) as Locale | null;
    if (savedLocale && (savedLocale === "en" || savedLocale === "es")) {
      setLocaleState(savedLocale);
    }
    setIsInitialized(true);
  }, []);

  // Save language preference when it changes
  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem(STORAGE_KEY, newLocale);
    // Update HTML lang attribute
    document.documentElement.lang = newLocale;
  }, []);

  // Toggle between languages
  const toggleLocale = useCallback(() => {
    const newLocale = locale === "en" ? "es" : "en";
    setLocale(newLocale);
  }, [locale, setLocale]);

  // Update HTML lang attribute on mount and locale change
  useEffect(() => {
    if (isInitialized) {
      document.documentElement.lang = locale;
    }
  }, [locale, isInitialized]);

  // Handle missing translation keys gracefully
  const onError = useCallback((error: IntlError) => {
    if (process.env.NODE_ENV === "development") {
      console.warn("[next-intl]", error.message);
    }
  }, []);

  // Render immediately with default "en" locale to avoid blank flash,
  // then update to saved locale once localStorage is read
  return (
    <LanguageContext.Provider value={{ locale, setLocale, toggleLocale }}>
      <NextIntlClientProvider
        locale={locale}
        messages={messages[locale]}
        timeZone="America/New_York"
        onError={onError}
      >
        {children}
      </NextIntlClientProvider>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
