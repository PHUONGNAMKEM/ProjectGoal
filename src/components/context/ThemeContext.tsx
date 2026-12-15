import { createContext, useContext, useEffect, useState } from "react";

// 'night' is a dark theme with a starry sky behind the interface
export const THEMES = ['light', 'dark', 'night'] as const;
export type Theme = typeof THEMES[number];
export type ThemeMode = Theme | 'system';

interface ThemeContextType {
    theme: Theme;          // the theme in use
    isDark: boolean;       // dark and night both use light text on dark surfaces
    mode: ThemeMode;       // what the user picked (a theme, or follow the system)
    setMode: (mode: ThemeMode) => void;
}

const MODE_KEY = 'themeMode';
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const isTheme = (value: string | null): value is Theme => THEMES.includes(value as Theme);

const systemTheme = (): Theme =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const readSavedMode = (): ThemeMode => {
    const savedMode = localStorage.getItem(MODE_KEY);
    if (savedMode === 'system' || isTheme(savedMode)) return savedMode;
    // older versions only saved "theme"
    const legacy = localStorage.getItem('theme');
    return isTheme(legacy) ? legacy : 'system';
};

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
    const [mode, setModeState] = useState<ThemeMode>(readSavedMode);
    const [system, setSystem] = useState<Theme>(systemTheme);
    const theme: Theme = mode === 'system' ? system : mode;
    const isDark = theme !== 'light';

    // Follow OS changes while in "system" mode
    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => setSystem(media.matches ? 'dark' : 'light');
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
        localStorage.setItem('theme', theme);
    }, [theme, isDark]);

    const setMode = (newMode: ThemeMode) => {
        localStorage.setItem(MODE_KEY, newMode);
        setModeState(newMode);
    };

    return (
        <ThemeContext.Provider value={{
            theme,
            isDark,
            mode,
            setMode,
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
