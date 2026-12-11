import { Button, message, notification, Popconfirm, Popover } from "antd";
import { useState } from "react";
import { Palette } from "lucide-react";
import { applyCardColorToAllAPI } from "../../../services/api.me.service";
import { PRESET_COLORS } from "../../../utils/appearance";
import { useI18n } from "../../../i18n/LanguageContext";
import ColorSwatches from "./ColorSwatches";

interface ApplyColorToAllProps {
    goalCount: number;
    onApplied: () => void;
    // show the panel inline (Settings) instead of in a popover (toolbar)
    inline?: boolean;
}

// One color for every goal card, or back to the default look
const ApplyColorToAll = ({ goalCount, onApplied, inline = false }: ApplyColorToAllProps) => {
    const { t } = useI18n();
    const [color, setColor] = useState(PRESET_COLORS[0]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);

    const apply = async (value: string | null) => {
        setLoading(true);
        const res = await applyCardColorToAllAPI(value);
        setLoading(false);
        if (res.data) {
            message.success(value ? t('appearance.appliedAll', { count: res.data.updated }) : t('appearance.resetDone'));
            setOpen(false);
            onApplied();
        } else {
            notification.error({ message: t('common.error'), description: res.message });
        }
    };

    const panel = (
        <div className={`flex flex-col gap-3 ${inline ? '' : 'max-w-[320px]'}`}>
            <p className="m-0 text-sm text-[var(--text-muted)]">{t('appearance.applyAllHint')}</p>
            <ColorSwatches value={color} onChange={setColor} />
            <div className="flex flex-wrap gap-2">
                <Popconfirm
                    title={t('appearance.applyAllConfirmTitle')}
                    description={t('appearance.applyAllConfirm', { count: goalCount })}
                    okText={t('common.apply')}
                    cancelText={t('common.cancel')}
                    onConfirm={() => apply(color)}
                    disabled={goalCount === 0}
                >
                    <Button type="primary" loading={loading} disabled={goalCount === 0}>
                        {t('appearance.applyAll')}
                    </Button>
                </Popconfirm>
                <Popconfirm
                    title={t('appearance.resetAllConfirm')}
                    okText={t('common.reset')}
                    cancelText={t('common.cancel')}
                    onConfirm={() => apply(null)}
                    disabled={goalCount === 0}
                >
                    <Button disabled={goalCount === 0}>{t('appearance.resetAll')}</Button>
                </Popconfirm>
            </div>
        </div>
    );

    if (inline) return panel;

    return (
        <Popover
            trigger="click"
            open={open}
            onOpenChange={setOpen}
            title={t('appearance.allCardsTitle')}
            content={panel}
            placement="bottomRight"
        >
            <Button icon={<Palette size={15} />}>{t('appearance.cardColor')}</Button>
        </Popover>
    );
};

export default ApplyColorToAll;
