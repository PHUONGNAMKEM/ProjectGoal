import { Checkbox, message, Tooltip } from "antd";
import { CheckboxChangeEvent } from "antd/es/checkbox";
import { useEffect, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities"
import dayjs from "dayjs";
import { Clock, Pencil } from "lucide-react";
import { TaskType } from "../../types/TaskType";
import { changeStatusTask } from "../../services/api.me.service";
import { useI18n } from "../../i18n/LanguageContext";

interface TaskProps {
    taskData: TaskType;
    loadTask: () => void;
    onClick: () => void;
}

// A task card: tick / untick freely, drag to move, pencil to edit
const Task = ({ taskData, loadTask, onClick }: TaskProps) => {
    const { t } = useI18n();
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
        useSortable({ id: taskData.idTask });

    const [isDone, setIsDone] = useState(taskData.isDone);
    const [saving, setSaving] = useState(false);
    useEffect(() => setIsDone(taskData.isDone), [taskData.isDone]);

    const onChangeStatus = async (e: CheckboxChangeEvent) => {
        const newStatus = e.target.checked;
        setIsDone(newStatus); // update the UI right away
        setSaving(true);
        const res = await changeStatusTask(taskData.idGoal, taskData.idTask, newStatus);
        setSaving(false);

        if (res.data) {
            message.success(newStatus ? t('task.markedDone') : t('task.markedNotDone'));
            loadTask();
        } else {
            setIsDone(!newStatus); // the server refused: put it back
            message.error(res.message || t('common.error'));
        }
    };

    const due = dayjs(taskData.dueDate);
    const daysToDue = due.startOf('day').diff(dayjs().startOf('day'), 'day');
    const dueClass = isDone ? '' : daysToDue < 0 ? 'task-card__due--overdue' : daysToDue === 0 ? 'task-card__due--today' : '';
    const dueLabel = !isDone && daysToDue === 0 ? t('task.dueToday') : due.format('DD/MM/YYYY');

    return (
        <div
            ref={setNodeRef}
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
                zIndex: isDragging ? 50 : 'auto',
                position: 'relative',
            }}
            className={`task-card ${isDone ? 'task-card--done' : ''} ${isDragging ? 'task-card--dragging' : ''}`}
        >
            <Tooltip title={isDone ? t('task.markNotDone') : t('task.markDone')}>
                <Checkbox checked={isDone} disabled={saving} onChange={onChangeStatus} />
            </Tooltip>

            <div className="task-card__body" {...listeners} {...attributes}>
                <span className="task-card__title">{taskData.title}</span>
                <span className={`task-card__due ${dueClass}`}>
                    <Clock size={12} />
                    {dueLabel}
                    {!isDone && daysToDue < 0 && ` · ${t('task.overdue')}`}
                </span>
            </div>

            <Tooltip title={t('common.edit')}>
                <button type="button" className="task-card__edit" onClick={onClick} aria-label={t('common.edit')}>
                    <Pencil size={14} />
                </button>
            </Tooltip>
        </div>
    );
}

export default Task;
