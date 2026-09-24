import { useLanguageStore } from '../store/useLanguageStore';
import en from '../locales/eng.json';
import hi from '../locales/hin.json';

const translations = { en, hi };

export const useTranslation = () => {
  const { language, setLanguage } = useLanguageStore();

  const t = (key: string): string => {
    const keys = key.split('.');
    let value: any = translations[language];
    for (const k of keys) {
      value = value?.[k];
    }
    return value ?? key;
  };

  return { t, language, setLanguage };
};
