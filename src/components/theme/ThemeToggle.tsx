import { Button, Dropdown, MenuProps } from 'antd';
import { Check, Moon, MoonStar, Sun } from 'lucide-react';
import { Theme, THEMES, useTheme } from '../context/ThemeContext';
import { useI18n } from '../../i18n/LanguageContext';

const ICONS: Record<Theme, typeof Sun> = { light: Sun, dark: Moon, night: MoonStar };

// Quick theme picker (the same setting as in Settings > Theme)
const ThemeToggle = () => {
    const { theme, setMode } = useTheme();
    const { t } = useI18n();
    const CurrentIcon = ICONS[theme];

    const items: MenuProps['items'] = THEMES.map(key => {
        const Icon = ICONS[key];
        return {
            key,
            icon: <Icon size={16} />,
            label: (
                <span className="flex items-center justify-between gap-4">
                    {t(`theme.${key}`)}
                    {theme === key && <Check size={14} />}
                </span>
            ),
        };
    });

    return (
        <Dropdown
            trigger={['click']}
            placement="bottomRight"
            menu={{
                items,
                selectable: true,
                selectedKeys: [theme],
                onClick: ({ key }) => setMode(key as Theme),
            }}
        >
            <Button
                title={t('theme.choose')}
                icon={<CurrentIcon size={16} color="var(--icon-theme-dark-mode)" />}
                className="!bg-[var(--background-icon-theme-dark-mode)] !text-[var(--text-color)] !border-[var(--border-default)]"
            >
                <span className="max-sm:!hidden">{t(`theme.${theme}`)}</span>
            </Button>
        </Dropdown>
    );
};

export default ThemeToggle;
