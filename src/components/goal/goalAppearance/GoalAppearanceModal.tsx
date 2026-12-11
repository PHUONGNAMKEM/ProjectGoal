import { Modal, notification, Segmented, Tabs, Upload } from "antd";
import { quickNoticesEnabled } from "../../../utils/quickNotice";
import { CSSProperties, useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import { GoalType } from "../../../types/Goal/GoalType";
import { GoalAppearancePayload, updateGoalAppearanceAPI } from "../../../services/api.me.service";
import { goalImageUrl, isDarkColor, PRESET_COLORS } from "../../../utils/appearance";
import { useI18n } from "../../../i18n/LanguageContext";
import { ACCEPTED_IMAGE_TYPES, compressImage, MAX_ORIGINAL_MB, MAX_UPLOAD_MB } from "../../../utils/compressImage";
import ColorSwatches from "./ColorSwatches";

type SurfaceMode = 'default' | 'color' | 'image';
type AppearanceTab = 'card' | 'board';

interface SurfaceDraft {
    mode: SurfaceMode;
    color: string;
    file: File | null;
    previewUrl: string | null; // current image or the newly picked file
}

const MB = 1024 * 1024;

const initialDraft = (color: string | null, image: string | null): SurfaceDraft => {
    const imageUrl = goalImageUrl(image);
    return {
        mode: imageUrl ? 'image' : color ? 'color' : 'default',
        color: color || PRESET_COLORS[0],
        file: null,
        previewUrl: imageUrl,
    };
};

const draftStyle = (draft: SurfaceDraft): { style: CSSProperties; dark: boolean } => {
    if (draft.mode === 'image' && draft.previewUrl) {
        return {
            style: {
                backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.25), rgba(0,0,0,0.65)), url("${draft.previewUrl}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                color: '#fff',
            },
            dark: true,
        };
    }
    if (draft.mode === 'color') {
        const dark = isDarkColor(draft.color);
        return { style: { backgroundColor: draft.color, color: dark ? '#fff' : '#1f2937' }, dark };
    }
    return { style: { backgroundColor: 'var(--surface)', color: 'var(--text-color)' }, dark: false };
};

interface GoalAppearanceModalProps {
    open: boolean;
    goal: GoalType | null;
    onClose: () => void;
    onSaved: () => void;
    initialTab?: AppearanceTab;
}

// Customize the background of a goal card (goal list) and of its task board
const GoalAppearanceModal = ({ open, goal, onClose, onSaved, initialTab = 'card' }: GoalAppearanceModalProps) => {
    const { t } = useI18n();
    const [tab, setTab] = useState<AppearanceTab>(initialTab);
    const [card, setCard] = useState<SurfaceDraft>(initialDraft(null, null));
    const [board, setBoard] = useState<SurfaceDraft>(initialDraft(null, null));
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (open && goal) {
            setTab(initialTab);
            setCard(initialDraft(goal.cardColor, goal.background));
            setBoard(initialDraft(goal.boardColor, goal.boardBackground));
        }
    }, [open, goal?.idGoal]);

    const surfacePayload = (draft: SurfaceDraft, kind: AppearanceTab): GoalAppearancePayload | null => {
        const colorKey = kind === 'card' ? 'cardColor' : 'boardColor';
        const imageKey = kind === 'card' ? 'cardImage' : 'boardImage';
        const removeKey = kind === 'card' ? 'removeCardImage' : 'removeBoardImage';

        if (draft.mode === 'default') return { [colorKey]: null, [removeKey]: true };
        if (draft.mode === 'color') return { [colorKey]: draft.color, [removeKey]: true };
        if (draft.file) return { [colorKey]: null, [imageKey]: draft.file };
        if (draft.previewUrl) return { [colorKey]: null }; // keep the current image
        return null; // image mode without an image
    };

    const handleSave = async () => {
        if (!goal) return;
        const cardPayload = surfacePayload(card, 'card');
        const boardPayload = surfacePayload(board, 'board');
        if (!cardPayload || !boardPayload) {
            notification.warning({ message: t('appearance.pickImageFirst') });
            setTab(!cardPayload ? 'card' : 'board');
            return;
        }

        setSaving(true);
        const res = await updateGoalAppearanceAPI(goal.idGoal, { ...cardPayload, ...boardPayload });
        setSaving(false);

        if (res.data) {
            if (quickNoticesEnabled()) notification.success({ message: t('appearance.saved') });
            onSaved();
            onClose();
        } else {
            notification.error({ message: t('common.error'), description: res.message });
        }
    };

    const surfaceEditor = (draft: SurfaceDraft, setDraft: (draft: SurfaceDraft) => void) => (
        <div className="flex flex-col gap-4">
            <Segmented
                value={draft.mode}
                onChange={(mode) => setDraft({ ...draft, mode: mode as SurfaceMode })}
                options={[
                    { value: 'default', label: t('appearance.modeDefault') },
                    { value: 'color', label: t('appearance.modeColor') },
                    { value: 'image', label: t('appearance.modeImage') },
                ]}
            />

            {draft.mode === 'default' && (
                <p className="m-0 text-sm text-[var(--text-muted)]">{t('appearance.defaultHint')}</p>
            )}

            {draft.mode === 'color' && (
                <ColorSwatches value={draft.color} onChange={(color) => setDraft({ ...draft, color })} />
            )}

            {draft.mode === 'image' && (
                <Upload.Dragger
                    accept={ACCEPTED_IMAGE_TYPES.join(',')}
                    showUploadList={false}
                    multiple={false}
                    beforeUpload={(file) => {
                        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
                            notification.error({ message: t('appearance.invalidImage') });
                            return Upload.LIST_IGNORE;
                        }
                        if (file.size > MAX_ORIGINAL_MB * MB) {
                            notification.error({ message: t('appearance.imageTooLarge', { size: MAX_ORIGINAL_MB }) });
                            return Upload.LIST_IGNORE;
                        }
                        // shrink it in the browser first; the server stores the small copy
                        compressImage(file)
                            .then(small => {
                                if (small.size > MAX_UPLOAD_MB * MB) {
                                    notification.error({ message: t('appearance.imageTooLarge', { size: MAX_UPLOAD_MB }) });
                                    return;
                                }
                                setDraft({ ...draft, file: small, previewUrl: URL.createObjectURL(small) });
                            })
                            .catch(() => notification.error({ message: t('appearance.invalidImage') }));
                        return false; // upload when saving
                    }}
                >
                    <div className="flex flex-col items-center gap-1 py-2">
                        <ImagePlus size={26} className="text-[var(--accent)]" />
                        <span>{draft.previewUrl ? t('appearance.replaceImage') : t('appearance.uploadImage')}</span>
                        <span className="text-xs text-[var(--text-muted)]">{t('appearance.imageRules', { size: MAX_ORIGINAL_MB })}</span>
                    </div>
                </Upload.Dragger>
            )}
        </div>
    );

    const cardLook = draftStyle(card);
    const boardLook = draftStyle(board);

    const preview = tab === 'card' ? (
        <div
            className="flex flex-col gap-2 p-4 border rounded-xl border-[var(--border-default)] min-h-[170px]"
            style={cardLook.style}
        >
            <span className="self-start px-2 py-0.5 text-xs font-semibold rounded-full"
                style={{ background: cardLook.dark ? 'rgba(255,255,255,0.18)' : 'rgba(22,119,255,0.12)', color: cardLook.dark ? '#fff' : '#1677ff' }}>
                {t('status.inProgress')}
            </span>
            <strong className="text-lg leading-snug">{goal?.title}</strong>
            <span className="text-sm opacity-80">{t('appearance.previewDescription')}</span>
            <div className="h-1.5 mt-auto rounded-full" style={{ background: 'rgba(127,127,127,0.25)' }}>
                <div className="h-full rounded-full w-2/3 bg-[#1677ff]" />
            </div>
        </div>
    ) : (
        <div className="flex gap-2 p-3 border rounded-xl border-[var(--border-default)] min-h-[170px]" style={boardLook.style}>
            {[3, 2, 1].map((rows, column) => (
                <div key={column} className="flex flex-col flex-1 gap-1.5 p-2 rounded-lg bg-[var(--surface-overlay)]">
                    <div className="w-2/3 h-2 rounded bg-[var(--text-muted)] opacity-60" />
                    {Array.from({ length: rows }).map((_, i) => (
                        <div key={i} className="h-5 rounded bg-[var(--surface-3)] border border-[var(--border-default)]" />
                    ))}
                </div>
            ))}
        </div>
    );

    return (
        <Modal
            title={goal ? t('appearance.modalTitle', { title: goal.title }) : ''}
            open={open}
            onCancel={onClose}
            onOk={handleSave}
            okText={t('common.save')}
            cancelText={t('common.cancel')}
            confirmLoading={saving}
            width={760}
            destroyOnClose
        >
            <Tabs
                activeKey={tab}
                onChange={(key) => setTab(key as AppearanceTab)}
                items={[
                    { key: 'card', label: t('appearance.cardTab') },
                    { key: 'board', label: t('appearance.boardTab') },
                ]}
            />
            <div className="grid gap-5 md:grid-cols-2">
                <div>
                    <p className="mt-0 mb-3 text-sm text-[var(--text-muted)]">
                        {tab === 'card' ? t('appearance.cardHint') : t('appearance.boardHint')}
                    </p>
                    {tab === 'card' ? surfaceEditor(card, setCard) : surfaceEditor(board, setBoard)}
                </div>
                <div>
                    <p className="mt-0 mb-3 text-sm font-medium text-[var(--text-secondary)]">{t('appearance.preview')}</p>
                    {preview}
                </div>
            </div>
        </Modal>
    );
};

export default GoalAppearanceModal;
