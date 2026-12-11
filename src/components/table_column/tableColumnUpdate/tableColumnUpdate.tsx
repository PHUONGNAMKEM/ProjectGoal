import { Input, Modal, notification } from "antd";
import { useEffect, useState } from "react";
import { ColumnTableType } from "../../../types/ColumnType";
import { updateTitleColumnAPI } from "../../../services/api.me.service";
import { useI18n } from "../../../i18n/LanguageContext";

interface ColumnUpdateProps {
    isModalOpen: boolean;
    setIsModalOpen: (open: boolean) => void;
    column: ColumnTableType | null;
    loadColumn: () => void;
}

// Rename a list
const TableColumnUpdate = ({ isModalOpen, setIsModalOpen, column, loadColumn }: ColumnUpdateProps) => {
    const { t } = useI18n();
    const [title, setTitle] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (column && isModalOpen) setTitle(column.title);
    }, [column, isModalOpen]);

    const handleUpdateColumn = async () => {
        if (!title.trim()) {
            notification.error({ message: t('form.missingFields'), description: t('form.titleRequired') });
            return;
        }
        if (title.trim() === column?.title.trim()) {
            setIsModalOpen(false);
            return;
        }

        setSaving(true);
        const res = await updateTitleColumnAPI(column?.idGoal, column?.idColumn, title.trim());
        setSaving(false);

        if (res?.data) {
            setIsModalOpen(false);
            loadColumn();
        } else {
            notification.error({ message: t('list.updateFailed'), description: res?.message });
        }
    }

    return (
        <Modal
            title={t('list.renameTitle')}
            open={isModalOpen}
            onOk={handleUpdateColumn}
            onCancel={() => setIsModalOpen(false)}
            confirmLoading={saving}
            maskClosable={false}
            okText={t('common.save')}
            cancelText={t('common.cancel')}
        >
            <Input
                className="mt-2"
                value={title}
                maxLength={200}
                onChange={(e) => setTitle(e.target.value)}
                onPressEnter={handleUpdateColumn}
                autoFocus
            />
        </Modal>
    );
}

export default TableColumnUpdate;
