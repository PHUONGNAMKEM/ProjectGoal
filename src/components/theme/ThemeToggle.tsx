import { Button, Tooltip } from 'antd';
import { MoonStar, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useI18n } from '../../i18n/LanguageContext';

const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();
    const { t } = useI18n();
    const isLight = theme === "light";

    return (
        <Tooltip title={isLight ? t('theme.switchToDark') : t('theme.switchToLight')}>
            <Button
                onClick={toggleTheme}
                icon={isLight
                    ? <MoonStar size={16} color="var(--icon-theme-dark-mode)" />
                    : <Sun size={16} color="var(--icon-theme-dark-mode)" />}
                className="!bg-[var(--background-icon-theme-dark-mode)] !text-[var(--text-color)] !border-[var(--border-default)]"
            >
                {isLight ? t('theme.dark') : t('theme.light')}
            </Button>
        </Tooltip>
    );
};

export default ThemeToggle;
