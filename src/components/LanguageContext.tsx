"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { translations, TranslationKey } from "@/lib/translations";

interface LanguageContextProps {
  language: "en" | "ar";
  dir: "ltr" | "rtl";
  toggleLanguage: () => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<"en" | "ar">("en");

  // Read saved preference from localStorage
  useEffect(() => {
    const savedLang = localStorage.getItem("lang") as "en" | "ar";
    if (savedLang === "en" || savedLang === "ar") {
      setLanguage(savedLang);
    }
  }, []);

  const dir = language === "ar" ? "rtl" : "ltr";

  const toggleLanguage = () => {
    const nextLang = language === "en" ? "ar" : "en";
    setLanguage(nextLang);
    localStorage.setItem("lang", nextLang);
  };

  const t = (key: TranslationKey): string => {
    const translationSet = translations[language];
    return translationSet[key] || translations.en[key] || String(key);
  };

  // Adjust page html tag properties
  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [language, dir]);

  return (
    <LanguageContext.Provider value={{ language, dir, toggleLanguage, t }}>
      <div dir={dir}>{children}</div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
