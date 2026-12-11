import { createContext, useContext, useEffect, useState } from "react";

export type Theme = 'light' | 'dark';
export type ThemeMode = Theme | 'system';

interface ThemeContextType {
    theme: Theme;          // the theme in use
    mode: ThemeMode;       // what the user picked (light / dark / follow the system)
    toggleTheme: () => void;
    setTheme: (theme: Theme) => void;
    setMode: (mode: ThemeMode) => void;
}

const MODE_KEY = 'themeMode';
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const systemTheme = (): Theme =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const readSavedMode = (): ThemeMode => {
    const savedMode = localStorage.getItem(MODE_KEY) as ThemeMode | null;
    if (savedMode === 'light' || savedMode === 'dark' || savedMode === 'system') return savedMode;
    // older versions only saved "theme"
    const legacy = localStorage.getItem('theme') as Theme | null;
    return legacy === 'light' || legacy === 'dark' ? legacy : 'system';
};

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
    const [mode, setModeState] = useState<ThemeMode>(readSavedMode);
    const [system, setSystem] = useState<Theme>(systemTheme);
    const theme: Theme = mode === 'system' ? system : mode;

    // Follow OS changes while in "system" mode
    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => setSystem(media.matches ? 'dark' : 'light');
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.style.colorScheme = theme;
        localStorage.setItem('theme', theme);
    }, [theme]);

    const setMode = (newMode: ThemeMode) => {
        localStorage.setItem(MODE_KEY, newMode);
        setModeState(newMode);
    };

    return (
        <ThemeContext.Provider value={{
            theme,
            mode,
            setMode,
            setTheme: (newTheme: Theme) => setMode(newTheme),
            toggleTheme: () => setMode(theme === 'light' ? 'dark' : 'light'),
        }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within ThemeProvider');
    return context;
}
