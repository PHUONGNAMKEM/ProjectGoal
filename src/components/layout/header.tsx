import { Link, useNavigate } from "react-router-dom";
import { Avatar, Dropdown, MenuProps } from "antd";
import { LoginOutlined, LogoutOutlined, SettingOutlined, UserAddOutlined } from '@ant-design/icons';
import { useContext } from "react";
import { Target } from "lucide-react";
import { AuthContext } from "../context/auth.context";
import { useLogout } from "../../hooks/useLogout";
import ThemeToggle from "../theme/ThemeToggle";
import LanguageSwitch from "../theme/LanguageSwitch";
import { useI18n } from "../../i18n/LanguageContext";
import "./layoutStyle/header.scss"

const Header = () => {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const { t } = useI18n();
    const handleLogout = useLogout();

    const userMenu: MenuProps['items'] = [
        { key: 'settings', icon: <SettingOutlined />, label: t('nav.settings') },
        { type: 'divider' },
        { key: 'logout', icon: <LogoutOutlined />, label: t('auth.logout'), danger: true },
    ];

    const onUserMenuClick: MenuProps['onClick'] = ({ key }) => {
        if (key === 'settings') navigate('/settings');
        if (key === 'logout') handleLogout();
    };

    return (
        <header className="app-header">
            <Link to={user ? "/goal" : "/login"} className="app-header__brand">
                <span className="app-header__logo"><Target size={18} /></span>
                Project Goal
            </Link>

            <div className="app-header__actions">
                <LanguageSwitch />
                <ThemeToggle />
                {user ? (
                    <Dropdown menu={{ items: userMenu, onClick: onUserMenuClick }} trigger={['click']} placement="bottomRight">
                        <button className="app-header__user" type="button">
                            <Avatar size={28} style={{ backgroundColor: '#1677ff' }}>
                                {user.username?.charAt(0).toUpperCase()}
                            </Avatar>
                            <span className="app-header__username">{user.username}</span>
                        </button>
                    </Dropdown>
                ) : (
                    <>
                        <Link to="/login" className="app-header__link"><LoginOutlined /> {t('auth.login')}</Link>
                        <Link to="/register" className="app-header__link"><UserAddOutlined /> {t('auth.register')}</Link>
                    </>
                )}
            </div>
        </header>
    );
}

export default Header;
