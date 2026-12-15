import { ConfigProvider, theme as antdTheme, ThemeConfig } from "antd";
import enUS from "antd/locale/en_US";
import viVN from "antd/locale/vi_VN";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import "dayjs/locale/en";
import { ReactNode, useEffect, useMemo } from "react";
import { Theme, useTheme } from "./ThemeContext";
import StarfieldBackground from "../theme/StarfieldBackground";
import { useI18n } from "../../i18n/LanguageContext";

// antd colors of each dark theme. Keep in step with the maps in styles/variable.scss.
// night: layout and menu are transparent so the sky shows; cards and popups stay solid.
const DARK_COLORS = {
    dark: {
        base: '#0b1220', container: '#131d2e', elevated: '#1a2638', border: '#2a3850', borderSecondary: '#233049',
        sider: '#0f172a', subMenu: '#0b1220', track: '#0b1220', selected: '#24344f',
    },
    night: {
        base: '#001529', container: '#0b2239', elevated: '#102a44', border: '#2a4562', borderSecondary: '#1d3550',
        sider: 'transparent', subMenu: 'transparent', track: '#061a2e', selected: '#1c4063',
    },
} satisfies Record<Exclude<Theme, 'light'>, Record<string, string>>;

/**
 * Connects antd to the app theme and language:
 * every antd component (modals, inputs, date pickers, dropdowns, notifications...)
 * follows light / dark mode and English / Vietnamese automatically.
 */
const AppConfigProvider = ({ children }: { children: ReactNode }) => {
    const { theme } = useTheme();
    const { language } = useI18n();

    const themeConfig = useMemo<ThemeConfig>(() => {
        const dark = theme === 'light' ? null : DARK_COLORS[theme];
        return {
            algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
            token: {
                colorPrimary: '#1677ff',
                borderRadius: 8,
                ...(dark ? { colorBgBase: dark.base, colorBgContainer: dark.container, colorBgElevated: dark.elevated, colorBorder: dark.border, colorBorderSecondary: dark.borderSecondary } : {}),
            },
            components: {
                Menu: dark
                    ? { darkItemBg: dark.sider, darkSubMenuItemBg: dark.subMenu, darkItemSelectedBg: '#1677ff' }
                    : {},
                Layout: {
                    siderBg: dark ? dark.sider : '#ffffff',
                    triggerBg: dark ? dark.sider : '#ffffff',
                },
                // Horizontal pickers: padded track, items spaced apart (gap in global.scss), clear selected item
                Segmented: {
                    trackPadding: 4,
                    trackBg: dark ? dark.track : '#eef1f6',
                    itemSelectedBg: dark ? dark.selected : '#ffffff',
                    itemSelectedColor: dark ? '#ffffff' : '#1f2937',
                    itemHoverBg: dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)',
                    itemColor: dark ? '#a8b3c7' : '#4b5563',
                },
            },
        };
    }, [theme]);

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
            <StarfieldBackground active={theme === 'night'} />
            {children}
        </ConfigProvider>
    );
};

export default AppConfigProvider;
