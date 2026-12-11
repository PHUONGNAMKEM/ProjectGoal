import { Alert, Button, Form, Input, message, notification } from "antd";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useContext, useState } from "react";
import { loginAPI } from "../services/api.me.service";
import { AuthContext } from "../components/context/auth.context";
import AuthLayout from "../components/layout/AuthLayout";
import { useI18n } from "../i18n/LanguageContext";

interface LoginFormValues {
    username: string;
    password: string;
}

const LoginPage = () => {
    const { t } = useI18n();
    const [form] = Form.useForm<LoginFormValues>();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [isLoading, setIsLoading] = useState(false);
    const { setUser } = useContext(AuthContext);

    // set by the axios interceptor when the server answers 401
    const sessionExpired = searchParams.get('expired') === '1';
    // set by PrivateRoute: the page the user tried to open
    const from = (location.state as { from?: string } | null)?.from;

    const onFinish = async (values: LoginFormValues) => {
        setIsLoading(true);
        const res = await loginAPI(values.username.trim(), values.password);
        setIsLoading(false);

        if (res.data?.access_token) {
            localStorage.setItem("access_token", res.data.access_token);
            setUser(res.data.user);
            message.success(t('auth.loginSuccess'));
            navigate(from && from !== '/login' ? from : '/goal', { replace: true });
        } else {
            notification.error({ message: t('auth.loginFailed'), description: res.message });
        }
    };

    return (
        <AuthLayout
            title={t('auth.loginTitle')}
            subtitle={t('auth.loginSubtitle')}
            footer={<>{t('auth.noAccount')} <Link to="/register">{t('auth.register')}</Link></>}
        >
            {sessionExpired && (
                <Alert className="mb-4" type="warning" showIcon message={t('auth.sessionExpired')} />
            )}
            <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
                <Form.Item
                    label={t('auth.username')}
                    name="username"
                    rules={[{ required: true, whitespace: true, message: t('auth.usernameRequired') }]}
                >
                    <Input autoComplete="username" autoFocus />
                </Form.Item>
                <Form.Item
                    label={t('auth.password')}
                    name="password"
                    rules={[{ required: true, message: t('auth.passwordRequired') }]}
                >
                    <Input.Password autoComplete="current-password" />
                </Form.Item>
                <Button type="primary" htmlType="submit" block loading={isLoading}>
                    {t('auth.login')}
                </Button>
            </Form>
        </AuthLayout>
    );
};

export default LoginPage;
