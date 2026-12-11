import { ConfigProvider, theme as antdTheme, ThemeConfig } from "antd";
import enUS from "antd/locale/en_US";
import viVN from "antd/locale/vi_VN";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import "dayjs/locale/en";
import { ReactNode, useEffect, useMemo } from "react";
import { useTheme } from "./ThemeContext";
import { useI18n } from "../../i18n/LanguageContext";

/**
 * Connects antd to the app theme and language:
 * every antd component (modals, inputs, date pickers, dropdowns, notifications...)
 * follows light / dark mode and English / Vietnamese automatically.
 */
const AppConfigProvider = ({ children }: { children: ReactNode }) => {
    const { theme } = useTheme();
    const { language } = useI18n();
    const isDark = theme === 'dark';

    const themeConfig = useMemo<ThemeConfig>(() => ({
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
            colorPrimary: '#1677ff',
            borderRadius: 8,
            ...(isDark ? { colorBgBase: '#0b1220', colorBgContainer: '#131d2e', colorBgElevated: '#1a2638', colorBorder: '#2a3850', colorBorderSecondary: '#233049' } : {}),
        },
        components: {
            Menu: isDark
                ? { darkItemBg: '#0f172a', darkSubMenuItemBg: '#0b1220', darkItemSelectedBg: '#1677ff' }
                : {},
            Layout: {
                siderBg: isDark ? '#0f172a' : '#ffffff',
                triggerBg: isDark ? '#0f172a' : '#ffffff',
            },
            // Horizontal pickers: padded track, items spaced apart (gap in global.scss), clear selected item
            Segmented: {
                trackPadding: 4,
                trackBg: isDark ? '#0b1220' : '#eef1f6',
                itemSelectedBg: isDark ? '#24344f' : '#ffffff',
                itemSelectedColor: isDark ? '#ffffff' : '#1f2937',
                itemHoverBg: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)',
                itemColor: isDark ? '#a8b3c7' : '#4b5563',
            },
        },
    }), [isDark]);

    const locale = language === 'vi' ? viVN : enUS;
    dayjs.locale(language === 'vi' ? 'vi' : 'en');

    // Static calls (notification.success, message.error, Modal.confirm) also follow theme and language
    useEffect(() => {
        ConfigProvider.config({
            holderRender: (node) => (
                <ConfigProvider theme={themeConfig} locale={locale}>{node}</ConfigProvider>
            ),
        });
    }, [themeConfig, locale]);

    return (
        <ConfigProvider theme={themeConfig} locale={locale}>
            {children}
        </ConfigProvider>
    );
};

export default AppConfigProvider;
