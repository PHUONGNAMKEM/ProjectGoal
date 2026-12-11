import { ColorPicker, Input, Modal, notification } from "antd";
import { useState } from "react";
import { createTypeofGoalAPI } from "../../../../services/api.me.service";
import { useI18n } from "../../../../i18n/LanguageContext";

interface TypeofGoalAddProps {
    isModalOpen: boolean;
    setIsModalOpen: (open: boolean) => void;
    loadGoal: () => void;
    idGoal: number | undefined;
    loadTypeofGoal: () => void;
}

// Create a new label and add it to the goal
const TypeofGoalAdd = ({ isModalOpen, setIsModalOpen, loadGoal, idGoal, loadTypeofGoal }: TypeofGoalAddProps) => {
    const { t } = useI18n();
    const [nameType, setNameType] = useState("");
    const [colorHex, setColorHex] = useState('#1677ff');
    const [saving, setSaving] = useState(false);

    const close = () => {
        setNameType("");
        setColorHex("#1677ff");
        setIsModalOpen(false);
    };

    const handleCreate = async () => {
        if (!nameType.trim()) {
            notification.error({ message: t('form.missingFields'), description: t('label.nameRequired') });
            return;
        }

        setSaving(true);
        const res = await createTypeofGoalAPI(nameType.trim(), colorHex, idGoal);
        setSaving(false);

        if (res.data) {
            close();
            loadGoal();
            loadTypeofGoal();
        } else {
            notification.error({ message: t('label.createFailed'), description: res.message });
        }
    };

    return (
        <Modal
            title={t('label.createTitle')}
            open={isModalOpen}
            onOk={handleCreate}
            onCancel={close}
            confirmLoading={saving}
            maskClosable={false}
            okText={t('common.create')}
            cancelText={t('common.cancel')}
        >
            <div className="flex flex-col gap-4 pt-2">
                <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium text-[var(--text-secondary)]">{t('label.name')}</span>
                    <Input
                        placeholder={t('label.namePlaceholder')}
                        value={nameType}
                        maxLength={100}
                        onChange={(event) => setNameType(event.target.value)} />
                </label>
                <div className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium text-[var(--text-secondary)]">{t('label.color')}</span>
                    <ColorPicker value={colorHex} showText disabledAlpha onChangeComplete={(color) => setColorHex(color.toHexString())} />
                </div>
            </div>
        </Modal>
    )
}

export default TypeofGoalAdd;
