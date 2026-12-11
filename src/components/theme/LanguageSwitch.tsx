import { Segmented, Tooltip } from 'antd';
import { Language, useI18n } from '../../i18n/LanguageContext';

// Quick EN / VI switch (the same setting as in Settings > Language)
const LanguageSwitch = () => {
    const { language, setLanguage, t } = useI18n();

    return (
        <Tooltip title={t('settings.language')}>
            <Segmented
                size="small"
                value={language}
                onChange={(value) => setLanguage(value as Language)}
                options={[
                    { label: 'EN', value: 'en' },
                    { label: 'VI', value: 'vi' },
                ]}
            />
        </Tooltip>
    );
};

export default LanguageSwitch;
