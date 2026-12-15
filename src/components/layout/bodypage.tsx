import {
    AimOutlined,
    FileDoneOutlined,
    LeftOutlined,
    PieChartOutlined,
    RightOutlined,
    SettingOutlined,
} from '@ant-design/icons';
import { Breadcrumb, Layout, Menu, MenuProps } from 'antd';
import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Bookmark, LayoutTemplate } from 'lucide-react';
import './layoutStyle/bodyPageStyle.scss'
import { useTheme } from '@components/context/ThemeContext';
import { useI18n } from '../../i18n/LanguageContext';
import { MessageKey } from '../../i18n/messages';

type SectionKey = 'goal' | 'saved' | 'templates' | 'tasks' | 'analytics' | 'settings';

const SECTIONS: { key: SectionKey; path: string; label: MessageKey; icon: React.ReactNode }[] = [
    { key: 'goal', path: '/goal', label: 'nav.goals', icon: <AimOutlined /> },
    { key: 'saved', path: '/saved', label: 'nav.saved', icon: <Bookmark size={15} /> },
    { key: 'templates', path: '/templates', label: 'nav.templates', icon: <LayoutTemplate size={15} /> },
    { key: 'tasks', path: '/tasks', label: 'nav.tasks', icon: <FileDoneOutlined /> },
    { key: 'analytics', path: '/analytics', label: 'nav.analytics', icon: <PieChartOutlined /> },
    { key: 'settings', path: '/settings', label: 'nav.settings', icon: <SettingOutlined /> },
];

// same width as the "md" breakpoint of antd's Sider
const SMALL_SCREEN = '(max-width: 767.98px)';

const BodyPage = () => {
    const { isDark } = useTheme();
    const { t } = useI18n();
    const location = useLocation();
    const { Content, Sider } = Layout;

    const [collapsedOnDesktop, setCollapsedOnDesktop] = useState(() => localStorage.getItem('siderCollapsed') === '1');
    // Phones: the side menu starts as an icon strip and closes again once a page is picked.
    // This does not touch the choice saved for larger screens.
    const [isSmall, setIsSmall] = useState(() => window.matchMedia(SMALL_SCREEN).matches);
    const [openOnSmall, setOpenOnSmall] = useState(false);
    const collapsed = isSmall ? !openOnSmall : collapsedOnDesktop;

    const onCollapse = (value: boolean, type: 'clickTrigger' | 'responsive') => {
        if (type === 'responsive') return; // handled by isSmall
        if (isSmall) {
            setOpenOnSmall(!value);
            return;
        }
        setCollapsedOnDesktop(value);
        localStorage.setItem('siderCollapsed', value ? '1' : '0');
    };

    // The selected menu item and the breadcrumb always follow the URL
    const sectionKey = (location.pathname.split('/')[1] || 'goal') as SectionKey;
    const section = SECTIONS.find(s => s.key === sectionKey) ?? SECTIONS[0];
    const isBoard = /^\/goal\/[^/]+\/tasks/.test(location.pathname);

    const items: MenuProps['items'] = SECTIONS.map(s => ({
        key: s.key,
        icon: s.icon,
        label: <Link to={s.path}>{t(s.label)}</Link>,
    }));

    const breadcrumbItems = [
        { title: isBoard ? <Link to={section.path}>{t(section.label)}</Link> : t(section.label) },
        ...(isBoard ? [{ title: t('nav.board') }] : []),
    ];

    return (
        <Layout className="body-layout" style={{ flex: 1, background: 'var(--background-content)' }}>
            <Sider
                collapsible
                collapsed={collapsed}
                onCollapse={onCollapse}
                width={220}
                collapsedWidth={isSmall ? 56 : 80}
                breakpoint="md"
                onBreakpoint={setIsSmall}
                style={{
                    background: "var(--background-sider)",
                    borderRight: "1px solid var(--border-default)"
                }}
                trigger={
                    <div className="sider-trigger">
                        {collapsed ? <RightOutlined /> : <LeftOutlined />}
                    </div>
                }
            >
                <Menu
                    theme={isDark ? 'dark' : 'light'}
                    mode="inline"
                    selectedKeys={[section.key]}
                    items={items}
                    onClick={() => setOpenOnSmall(false)}
                    style={{ background: 'transparent', borderInlineEnd: 'none', paddingTop: 8 }}
                />
            </Sider>
            <Layout style={{ background: "var(--background-content)" }}>
                <Content className="body-content">
                    <Breadcrumb className="body-breadcrumb" items={breadcrumbItems} />
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    );
}

export default BodyPage;
