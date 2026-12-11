import { Button, Input, notification } from "antd";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { createColumnAPI } from "../../services/api.me.service";
import { useI18n } from "../../i18n/LanguageContext";

type AddColumnTitleProps = {
    loadColumn: () => void;
    isFirst?: boolean; // the board has no list yet
}

// "Add another list": its own block at the end of the board, same size as a list
const AddColumnTitle = ({ loadColumn, isFirst = false }: AddColumnTitleProps) => {
    const { t } = useI18n();
    const [isAdding, setIsAdding] = useState(isFirst);
    const [titleColumn, setTitleColumn] = useState("");
    const [saving, setSaving] = useState(false);
    const { idGoal } = useParams();

    const handleAdd = async () => {
        if (!titleColumn.trim()) {
            notification.error({ message: t('form.missingFields'), description: t('form.titleRequired') });
            return;
        }

        setSaving(true);
        const res = await createColumnAPI(idGoal, titleColumn.trim());
        setSaving(false);

        if (res?.data) {
            setTitleColumn("");
            setIsAdding(false);
            loadColumn();
        } else {
            notification.error({ message: t('list.createFailed'), description: res?.message });
        }
    };

    return (
        <div className={`board-add-list ${isFirst ? 'board-add-list--first' : ''}`}>
            {isAdding ? (
                <div className="flex flex-col gap-2">
                    {isFirst && <p className="m-0 text-sm text-[var(--text-secondary)]">{t('list.firstHint')}</p>}
                    <Input
                        placeholder={t('list.titlePlaceholder')}
                        value={titleColumn}
                        maxLength={200}
                        onChange={(e) => setTitleColumn(e.target.value)}
                        onPressEnter={handleAdd}
                        autoFocus
                    />
                    <div className="flex gap-2">
                        <Button type="primary" loading={saving} onClick={handleAdd}>{t('list.add')}</Button>
                        <Button onClick={() => { setIsAdding(false); setTitleColumn(""); }}>{t('common.cancel')}</Button>
                    </div>
                </div>
            ) : (
                <button type="button" className="board-add-list__button" onClick={() => setIsAdding(true)}>
                    <Plus size={16} /> {t('list.addAnother')}
                </button>
            )}
        </div>
    );
};

export default AddColumnTitle;
