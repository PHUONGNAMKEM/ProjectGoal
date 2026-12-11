import { Link, useNavigate } from "react-router-dom";
import { Dropdown, MenuProps } from "antd";
import { LoginOutlined, LogoutOutlined, SettingOutlined, UserAddOutlined } from '@ant-design/icons';
import { useContext } from "react";
import logo from "../../assets/logo.png";
import { AuthContext } from "../context/auth.context";
import { useLogout } from "../../hooks/useLogout";
import ThemeToggle from "../theme/ThemeToggle";
import LanguageSwitch from "../theme/LanguageSwitch";
import UserAvatar from "./UserAvatar";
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
                <img src={logo} alt="" className="app-header__logo" />
                Project Goal
            </Link>

            <div className="app-header__actions">
                <LanguageSwitch />
                <ThemeToggle />
                {user ? (
                    <Dropdown menu={{ items: userMenu, onClick: onUserMenuClick }} trigger={['click']} placement="bottomRight">
                        <button className="app-header__user" type="button">
                            <UserAvatar user={user} size={28} />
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
