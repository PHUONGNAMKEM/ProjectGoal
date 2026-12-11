import { Button, Col, Descriptions, Form, Input, notification, Row, Segmented } from "antd";
import { useContext, useEffect, useState } from "react";
import dayjs from "dayjs";
import { KeyRound, Languages, LogOut, Monitor, Moon, Palette, Sun, UserRound } from "lucide-react";
import { AuthContext } from "../components/context/auth.context";
import { ThemeMode, useTheme } from "../components/context/ThemeContext";
import ApplyColorToAll from "../components/goal/goalAppearance/ApplyColorToAll";
import { useGoals } from "../hooks/useGoals";
import { useLogout } from "../hooks/useLogout";
import { Language, useI18n } from "../i18n/LanguageContext";
import { changePasswordAPI, getAccountAPI, updateAccountAPI } from "../services/api.me.service";

const MIN_PASSWORD_LENGTH = 6;

interface ProfileValues {
    username: string;
    email: string;
}

interface PasswordValues {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

const Section = ({ icon, title, hint, children }: { icon: React.ReactNode; title: string; hint?: string; children: React.ReactNode }) => (
    <section className="flex flex-col gap-4 p-5 panel">
        <div className="flex items-start gap-3">
            <span className="grid w-9 h-9 rounded-xl place-items-center shrink-0 bg-[var(--accent-soft)] text-[var(--accent)]">
                {icon}
            </span>
            <div>
                <h2 className="m-0 text-base font-semibold text-[var(--text-color)]">{title}</h2>
                {hint && <p className="mt-0.5 mb-0 text-sm text-[var(--text-muted)]">{hint}</p>}
            </div>
        </div>
        {children}
    </section>
);

const capitalize = (text: string) => (text ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : '');

const SettingPage = () => {
    const { t, language, setLanguage } = useI18n();
    const { mode, setMode } = useTheme();
    const { user, setUser } = useContext(AuthContext);
    const { goals, loadGoals } = useGoals();
    const logout = useLogout();

    const [profileForm] = Form.useForm<ProfileValues>();
    const [passwordForm] = Form.useForm<PasswordValues>();
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);

    // refresh the account (the login response may lack fields such as createdAt)
    useEffect(() => {
        getAccountAPI().then(res => {
            if (res.data?.user) setUser(res.data.user);
        });
    }, [setUser]);

    useEffect(() => {
        if (user) profileForm.setFieldsValue({ username: user.username, email: user.email });
    }, [user, profileForm]);

    const saveProfile = async (values: ProfileValues) => {
        setSavingProfile(true);
        const res = await updateAccountAPI(values.username.trim(), values.email.trim());
        setSavingProfile(false);
        if (res.data?.user) {
            setUser(res.data.user); // the header shows the new name right away
            notification.success({ message: t('settings.profileSaved') });
        } else {
            notification.error({ message: t('settings.profileFailed'), description: res.message });
        }
    };

    const savePassword = async (values: PasswordValues) => {
        setSavingPassword(true);
        const res = await changePasswordAPI(values.currentPassword, values.newPassword);
        setSavingPassword(false);
        if (res.data) {
            passwordForm.resetFields();
            notification.success({ message: t('settings.passwordChanged') });
        } else {
            notification.error({ message: t('settings.passwordFailed'), description: res.message });
        }
    };

    const themeOptions: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
        { value: 'light', label: t('theme.light'), icon: <Sun size={15} /> },
        { value: 'dark', label: t('theme.dark'), icon: <Moon size={15} /> },
        { value: 'system', label: t('settings.themeSystem'), icon: <Monitor size={15} /> },
    ];

    return (
        <>
            <div className="page-toolbar">
                <div>
                    <h1 className="page-title">{t('settings.title')}</h1>
                    <p className="page-subtitle">{t('settings.subtitle')}</p>
                </div>
            </div>

            <Row gutter={[16, 16]}>
                <Col xs={24} xl={12} className="flex flex-col gap-4">
                    <Section icon={<Sun size={18} />} title={t('settings.appearance')} hint={t('settings.appearanceHint')}>
                        <Segmented<ThemeMode>
                            block
                            value={mode}
                            onChange={setMode}
                            options={themeOptions.map(option => ({
                                value: option.value,
                                label: <span className="inline-flex items-center gap-2 py-1">{option.icon}{option.label}</span>,
                            }))}
                        />
                    </Section>

                    <Section icon={<Languages size={18} />} title={t('settings.language')} hint={t('settings.languageHint')}>
                        <Segmented<Language>
                            block
                            value={language}
                            onChange={setLanguage}
                            options={[
                                { value: 'en', label: <span className="inline-block py-1">English</span> },
                                { value: 'vi', label: <span className="inline-block py-1">Tiếng Việt</span> },
                            ]}
                        />
                    </Section>

                    <Section icon={<Palette size={18} />} title={t('settings.goalCards')} hint={t('settings.goalCardsHint', { count: goals.length })}>
                        <ApplyColorToAll inline goalCount={goals.length} onApplied={loadGoals} />
                    </Section>
                </Col>

                <Col xs={24} xl={12} className="flex flex-col gap-4">
                    <Section icon={<UserRound size={18} />} title={t('settings.account')} hint={t('settings.accountHint')}>
                        <Descriptions
                            size="small"
                            column={{ xs: 1, sm: 3 }}
                            items={[
                                { key: 'rank', label: t('settings.rank'), children: capitalize(String(user?.rank ?? '')) || '—' },
                                { key: 'point', label: t('settings.points'), children: user?.point ?? 0 },
                                { key: 'joined', label: t('settings.joined'), children: user?.createdAt ? dayjs(user.createdAt).format('DD/MM/YYYY') : '—' },
                            ]}
                        />
                        <Form form={profileForm} layout="vertical" onFinish={saveProfile} requiredMark={false}>
                            <Row gutter={12}>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label={t('auth.username')}
                                        name="username"
                                        rules={[{ required: true, whitespace: true, message: t('auth.usernameRequired') }]}
                                    >
                                        <Input maxLength={200} autoComplete="username" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label={t('auth.email')}
                                        name="email"
                                        rules={[
                                            { required: true, message: t('auth.emailRequired') },
                                            { type: 'email', message: t('auth.emailInvalid') },
                                        ]}
                                    >
                                        <Input maxLength={200} autoComplete="email" />
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Button type="primary" htmlType="submit" loading={savingProfile}>{t('common.save')}</Button>
                        </Form>
                    </Section>

                    <Section icon={<KeyRound size={18} />} title={t('settings.password')} hint={t('settings.passwordHint', { count: MIN_PASSWORD_LENGTH })}>
                        <Form form={passwordForm} layout="vertical" onFinish={savePassword} requiredMark={false}>
                            <Form.Item
                                label={t('settings.currentPassword')}
                                name="currentPassword"
                                rules={[{ required: true, message: t('auth.passwordRequired') }]}
                            >
                                <Input.Password autoComplete="current-password" />
                            </Form.Item>
                            <Row gutter={12}>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label={t('settings.newPassword')}
                                        name="newPassword"
                                        rules={[
                                            { required: true, message: t('auth.passwordRequired') },
                                            { min: MIN_PASSWORD_LENGTH, message: t('settings.passwordTooShort', { count: MIN_PASSWORD_LENGTH }) },
                                        ]}
                                    >
                                        <Input.Password autoComplete="new-password" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label={t('settings.confirmPassword')}
                                        name="confirmPassword"
                                        dependencies={['newPassword']}
                                        rules={[
                                            { required: true, message: t('settings.confirmRequired') },
                                            ({ getFieldValue }) => ({
                                                validator: (_, value) => !value || value === getFieldValue('newPassword')
                                                    ? Promise.resolve()
                                                    : Promise.reject(new Error(t('settings.passwordMismatch'))),
                                            }),
                                        ]}
                                    >
                                        <Input.Password autoComplete="new-password" />
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Button type="primary" htmlType="submit" loading={savingPassword}>{t('settings.changePassword')}</Button>
                        </Form>
                    </Section>

                    <Section icon={<LogOut size={18} />} title={t('settings.session')} hint={t('settings.sessionHint')}>
                        <div>
                            <Button danger icon={<LogOut size={15} />} onClick={logout}>{t('auth.logout')}</Button>
                        </div>
                    </Section>
                </Col>
            </Row>
        </>
    );
};

export default SettingPage;
