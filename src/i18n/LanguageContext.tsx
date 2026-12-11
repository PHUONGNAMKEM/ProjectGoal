import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { messages, MessageKey } from "./messages";

export type Language = 'en' | 'vi';
export type Localized = { en: string; vi: string };
type Params = Record<string, string | number>;

interface LanguageContextType {
    language: Language;
    setLanguage: (language: Language) => void;
    // translate a UI text: t('goal.edit'), t('goal.daysLeft', { count: 3 })
    t: (key: MessageKey, params?: Params) => string;
    // pick the right language from content that has both (templates)
    lt: (text: Localized) => string;
}

const LANGUAGE_KEY = 'language';
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const readSavedLanguage = (): Language => {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (saved === 'en' || saved === 'vi') return saved;
    return navigator.language?.toLowerCase().startsWith('vi') ? 'vi' : 'en';
};

const format = (text: string, params?: Params) =>
    params ? text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match)) : text;

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
    const [language, setLanguageState] = useState<Language>(readSavedLanguage);

    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    const setLanguage = useCallback((value: Language) => {
        localStorage.setItem(LANGUAGE_KEY, value);
        setLanguageState(value);
    }, []);

    const value = useMemo<LanguageContextType>(() => ({
        language,
        setLanguage,
        t: (key, params) => format(messages[language][key] ?? messages.en[key] ?? key, params),
        lt: (text) => text[language] || text.en,
    }), [language, setLanguage]);

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useI18n = () => {
    const context = useContext(LanguageContext);
    if (!context) throw new Error('useI18n must be used within LanguageProvider');
    return context;
};
