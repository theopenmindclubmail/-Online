import {createContext, useContext, useEffect, useState, type ReactNode} from 'react';

export type AppLanguage = 'el' | 'en';

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  t: (el: string, en: string) => string;
}

const STORAGE_KEY = 'agora-lang';

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'el',
  setLang: () => {},
  t: (el) => el,
});

export function LanguageProvider({children}: {children: ReactNode}) {
  const [lang, setLangState] = useState<AppLanguage>('el');

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const setLang = (next: AppLanguage) => {
    setLangState(next);
  };

  const t = (el: string, en: string) => (lang === 'en' ? en : el);

  return (
    <LanguageContext.Provider value={{lang, setLang, t}}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
