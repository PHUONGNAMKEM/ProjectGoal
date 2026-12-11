import { Button, Form, Input, notification } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { IRegisterFormValues } from "../interface/IRegisterFormValues";
import { registerUserAPI } from "../services/api.me.service";
import AuthLayout from "../components/layout/AuthLayout";
import { useI18n } from "../i18n/LanguageContext";

// at least 6 characters with lowercase, uppercase, a digit and a special character
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{6,}$/;

const RegisterPage = () => {
    const { t } = useI18n();
    const [form] = Form.useForm<IRegisterFormValues>();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    const onFinish = async (values: IRegisterFormValues) => {
        setIsLoading(true);
        const res = await registerUserAPI(values.username.trim(), values.email.trim(), values.password);
        setIsLoading(false);

        if (res.data) {
            notification.success({ message: t('auth.registerSuccess'), description: t('auth.registerSuccessHint') });
            navigate("/login");
        } else {
            // the interceptor returns the error body: read res.message, not res.data.message
            notification.error({ message: t('auth.registerFailed'), description: res.message });
        }
    };

    return (
        <AuthLayout
            title={t('auth.registerTitle')}
            subtitle={t('auth.registerSubtitle')}
            footer={<>{t('auth.haveAccount')} <Link to="/login">{t('auth.login')}</Link></>}
        >
            <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
                <Form.Item
                    label={t('auth.username')}
                    name="username"
                    rules={[{ required: true, whitespace: true, message: t('auth.usernameRequired') }]}
                >
                    <Input autoComplete="username" maxLength={200} autoFocus />
                </Form.Item>
                <Form.Item
                    label={t('auth.email')}
                    name="email"
                    rules={[
                        { required: true, message: t('auth.emailRequired') },
                        { type: 'email', message: t('auth.emailInvalid') },
                    ]}
                >
                    <Input autoComplete="email" maxLength={200} />
                </Form.Item>
                <Form.Item
                    label={t('auth.password')}
                    name="password"
                    rules={[
                        { required: true, message: t('auth.passwordRequired') },
                        { pattern: STRONG_PASSWORD, message: t('auth.passwordStrength') },
                    ]}
                >
                    <Input.Password autoComplete="new-password" />
                </Form.Item>
                <Button type="primary" htmlType="submit" block loading={isLoading}>
                    {t('auth.register')}
                </Button>
            </Form>
        </AuthLayout>
    );
};

export default RegisterPage;
