import { Button, DatePicker, Input, notification } from "antd";
import { useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { Plus } from "lucide-react";
import { createTaskAPI } from "../../services/api.me.service";
import { ColumnTableType } from "../../types/ColumnType";
import { useI18n } from "../../i18n/LanguageContext";

type AddNewTaskProps = {
    loadTask: () => void;
    column: ColumnTableType;
}

// "Add a task" at the bottom of a list
const AddNewTask = ({ column, loadTask }: AddNewTaskProps) => {
    const { t } = useI18n();
    const [isAdding, setIsAdding] = useState(false);
    const [titleTask, setTitleTask] = useState("");
    const [dueDate, setDueDate] = useState<Dayjs | null>(null);
    const [saving, setSaving] = useState(false);

    const reset = () => {
        setTitleTask("");
        setDueDate(null);
        setIsAdding(false);
    };

    const handleAdd = async () => {
        if (!titleTask.trim()) {
            notification.error({ message: t('form.missingFields'), description: t('form.titleRequired') });
            return;
        }
        if (!dueDate) {
            notification.error({ message: t('form.missingFields'), description: t('task.dueRequired') });
            return;
        }

        setSaving(true);
        const res = await createTaskAPI(titleTask.trim(), dueDate, column.idGoal, column.idColumn);
        setSaving(false);

        if (res?.data) {
            reset();
            loadTask();
        } else {
            notification.error({ message: t('task.createFailed'), description: res?.message });
        }
    };

    if (!isAdding) {
        return (
            <div className="add-task">
                <button type="button" className="add-task__button" onClick={() => setIsAdding(true)}>
                    <Plus size={16} /> {t('task.add')}
                </button>
            </div>
        );
    }

    return (
        <div className="add-task">
            <div className="add-task__form">
                <Input
                    placeholder={t('task.titlePlaceholder')}
                    value={titleTask}
                    maxLength={200}
                    onChange={(e) => setTitleTask(e.target.value)}
                    onPressEnter={handleAdd}
                    autoFocus
                />
                <DatePicker
                    value={dueDate}
                    onChange={setDueDate}
                    format="DD/MM/YYYY"
                    placeholder={t('task.dueDatePlaceholder')}
                    // a new task cannot be due in the past
                    disabledDate={(day) => day.isBefore(dayjs(), 'day')}
                    style={{ width: '100%' }}
                />
                <div className="flex gap-2">
                    <Button type="primary" loading={saving} onClick={handleAdd}>{t('task.addButton')}</Button>
                    <Button onClick={reset}>{t('common.cancel')}</Button>
                </div>
            </div>
        </div>
    );
};

export default AddNewTask;
