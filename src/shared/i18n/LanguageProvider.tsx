'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { resolveLanguage, setLanguage } from './language';
import { translateKey } from './translations';

type Lang = 'fa' | 'en';

interface LanguageContextValue {
  lang: Lang;
  toggleLanguage: () => void;
  setLang: (lang: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'fa',
  toggleLanguage: () => {},
  setLang: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => resolveLanguage());

  const setLang = useCallback((newLang: Lang) => {
    setLangState(newLang);
    setLanguage(newLang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'fa' ? 'en' : 'fa';
      setLanguage(next);
      return next;
    });
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}

export function useT() {
  const { lang } = useLang();
  const t = useCallback((key: string) => translateKey(key, lang), [lang]);
  return { t, lang };
}
