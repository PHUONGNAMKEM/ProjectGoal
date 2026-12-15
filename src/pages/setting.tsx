import { Button, Col, Form, Input, notification, Row, Segmented, Switch, Upload } from "antd";
import { useContext, useEffect, useState } from "react";
import dayjs from "dayjs";
import { Bell, ImagePlus, KeyRound, Languages, LogOut, Monitor, Moon, MoonStar, Palette, Sun, Trash2, UserRound } from "lucide-react";
import { AuthContext } from "../components/context/auth.context";
import { ThemeMode, useTheme } from "../components/context/ThemeContext";
import ApplyColorToAll from "../components/goal/goalAppearance/ApplyColorToAll";
import { useGoals } from "../hooks/useGoals";
import { useLogout } from "../hooks/useLogout";
import { Language, useI18n } from "../i18n/LanguageContext";
import { changePasswordAPI, getAccountAPI, removeAvatarAPI, updateAccountAPI, updateAvatarAPI } from "../services/api.me.service";
import UserAvatar from "../components/layout/UserAvatar";
import { ACCEPTED_IMAGE_TYPES, compressImage, MAX_ORIGINAL_MB, MAX_UPLOAD_MB } from "../utils/compressImage";
import { quickNoticesEnabled, setQuickNoticesEnabled } from "../utils/quickNotice";

const MIN_PASSWORD_LENGTH = 6;
const MB = 1024 * 1024;
// profile pictures are small: a 256px square is plenty for every place they appear
const AVATAR_SIDE = 256;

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
    const [quickNotices, setQuickNotices] = useState(quickNoticesEnabled);
    const [savingAvatar, setSavingAvatar] = useState(false);

    const toggleQuickNotices = (enabled: boolean) => {
        setQuickNotices(enabled);
        setQuickNoticesEnabled(enabled);
    };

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

    // Check, crop to a square, compress, then upload right away
    const pickAvatar = (file: File) => {
        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
            notification.error({ message: t('appearance.invalidImage') });
            return Upload.LIST_IGNORE;
        }
        if (file.size > MAX_ORIGINAL_MB * MB) {
            notification.error({ message: t('appearance.imageTooLarge', { size: MAX_ORIGINAL_MB }) });
            return Upload.LIST_IGNORE;
        }
        setSavingAvatar(true);
        compressImage(file, { maxSide: AVATAR_SIDE, square: true })
            .then(async small => {
                if (small.size > MAX_UPLOAD_MB * MB) {
                    notification.error({ message: t('appearance.imageTooLarge', { size: MAX_UPLOAD_MB }) });
                    return;
                }
                const res = await updateAvatarAPI(small);
                if (res.data?.user) {
                    setUser(res.data.user);
                    notification.success({ message: t('settings.avatarSaved') });
                } else {
                    notification.error({ message: t('settings.avatarFailed'), description: res.message });
                }
            })
            .catch(() => notification.error({ message: t('appearance.invalidImage') }))
            .finally(() => setSavingAvatar(false));
        return false; // we upload ourselves
    };

    const removeAvatar = async () => {
        setSavingAvatar(true);
        const res = await removeAvatarAPI();
        setSavingAvatar(false);
        if (res.data?.user) {
            setUser(res.data.user);
            notification.success({ message: t('settings.avatarRemoved') });
        } else {
            notification.error({ message: t('settings.avatarFailed'), description: res.message });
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
        { value: 'night', label: t('theme.night'), icon: <MoonStar size={15} /> },
        { value: 'system', label: t('settings.themeSystem'), icon: <Monitor size={15} /> },
    ];

    const accountFacts = [
        { key: 'rank', label: t('settings.rank'), value: capitalize(String(user?.rank ?? '')) || '—' },
        { key: 'point', label: t('settings.points'), value: user?.point ?? 0 },
        { key: 'joined', label: t('settings.joined'), value: user?.createdAt ? dayjs(user.createdAt).format('DD/MM/YYYY') : '—' },
    ];

    // Two columns on wide screens (one on small ones). Plain divs with CSS grid:
    // layout classes on antd <Col> lose to antd's own display rule (L-016).
    return (
        <div className="w-full max-w-[1440px]">
            <div className="page-toolbar">
                <div>
                    <h1 className="page-title">{t('settings.title')}</h1>
                    <p className="page-subtitle">{t('settings.subtitle')}</p>
                </div>
            </div>

            <div className="grid items-start grid-cols-1 gap-4 xl:grid-cols-2">
                <div className="flex flex-col gap-4">
                    <Section icon={<Sun size={18} />} title={t('settings.appearance')} hint={t('settings.appearanceHint')}>
                        <Segmented<ThemeMode>
                            block
                            className="[&_.ant-segmented-item-label]:max-sm:!px-1"
                            value={mode}
                            onChange={setMode}
                            options={themeOptions.map(option => ({
                                value: option.value,
                                label: <span className="inline-flex flex-col items-center gap-1 py-1.5 leading-tight text-center whitespace-normal max-sm:text-xs">{option.icon}{option.label}</span>,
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

                    <Section icon={<Bell size={18} />} title={t('settings.notifications')} hint={t('settings.notificationsHint')}>
                        <label className="flex items-start justify-between gap-4 cursor-pointer">
                            <div>
                                <div className="text-sm font-medium text-[var(--text-color)]">{t('settings.quickNotices')}</div>
                                <p className="mt-0.5 mb-0 text-sm text-[var(--text-muted)]">{t('settings.quickNoticesHint')}</p>
                            </div>
                            <Switch checked={quickNotices} onChange={toggleQuickNotices} className="mt-0.5 shrink-0" />
                        </label>
                    </Section>

                    <Section icon={<Palette size={18} />} title={t('settings.goalCards')} hint={t('settings.goalCardsHint', { count: goals.length })}>
                        <ApplyColorToAll inline goalCount={goals.length} onApplied={loadGoals} />
                    </Section>
                </div>

                <div className="flex flex-col gap-4">

                    <Section icon={<UserRound size={18} />} title={t('settings.account')} hint={t('settings.accountHint')}>
                        <div className="flex items-center gap-4">
                            <UserAvatar user={user} size={64} />
                            <div className="flex flex-col gap-2">
                                <div className="flex flex-wrap gap-2">
                                    <Upload accept={ACCEPTED_IMAGE_TYPES.join(',')} showUploadList={false} beforeUpload={pickAvatar}>
                                        <Button icon={<ImagePlus size={15} />} loading={savingAvatar}>{t('settings.avatarChange')}</Button>
                                    </Upload>
                                    {user?.avatar && (
                                        <Button icon={<Trash2 size={15} />} onClick={removeAvatar} disabled={savingAvatar}>
                                            {t('settings.avatarRemove')}
                                        </Button>
                                    )}
                                </div>
                                <span className="text-xs text-[var(--text-muted)]">{t('settings.avatarHint', { count: MAX_ORIGINAL_MB })}</span>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                            {accountFacts.map(fact => (
                                <div key={fact.key} className="flex gap-1.5">
                                    <span className="text-[var(--text-muted)]">{fact.label}:</span>
                                    <span className="font-medium text-[var(--text-color)]">{fact.value}</span>
                                </div>
                            ))}
                        </div>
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
                            <Row gutter={12}>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label={t('settings.currentPassword')}
                                        name="currentPassword"
                                        rules={[{ required: true, message: t('auth.passwordRequired') }]}
                                    >
                                        <Input.Password autoComplete="current-password" />
                                    </Form.Item>
                                </Col>
                            </Row>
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
                </div>
            </div>
        </div>
    );
};

export default SettingPage;
