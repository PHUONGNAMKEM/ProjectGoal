import { useCallback, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import { AuthContext } from "../components/context/auth.context";
import { logoutAPI } from "../services/api.me.service";
import { useI18n } from "../i18n/LanguageContext";

// Log out: tell the server, forget the token and the user, go to the login page
export const useLogout = () => {
    const navigate = useNavigate();
    const { setUser } = useContext(AuthContext);
    const { t } = useI18n();

    return useCallback(async () => {
        await logoutAPI();
        localStorage.removeItem("access_token");
        setUser(null);
        message.success(t('auth.logoutSuccess'));
        navigate("/login");
    }, [navigate, setUser, t]);
};
