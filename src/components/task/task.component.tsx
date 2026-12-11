import { Checkbox, message, Tooltip } from "antd";
import { quickNoticesEnabled } from "../../utils/quickNotice";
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

type Translate = ReturnType<typeof useI18n>['t'];

// Due date text and color of a task card
const dueInfo = (dueDate: TaskType['dueDate'], isDone: boolean, t: Translate) => {
    const due = dayjs(dueDate);
    const daysToDue = due.startOf('day').diff(dayjs().startOf('day'), 'day');
    return {
        className: isDone ? '' : daysToDue < 0 ? 'task-card__due--overdue' : daysToDue === 0 ? 'task-card__due--today' : '',
        label: (!isDone && daysToDue === 0 ? t('task.dueToday') : due.format('DD/MM/YYYY'))
            + (!isDone && daysToDue < 0 ? ` · ${t('task.overdue')}` : ''),
    };
};

// Static copy of a task card that follows the pointer while dragging (no drag hooks, no actions)
export const TaskCardPreview = ({ taskData }: { taskData: TaskType }) => {
    const { t } = useI18n();
    const due = dueInfo(taskData.dueDate, taskData.isDone, t);
    return (
        <div className={`task-card ${taskData.isDone ? 'task-card--done' : ''}`}>
            <Checkbox checked={taskData.isDone} tabIndex={-1} />
            <div className="task-card__body">
                <span className="task-card__title">{taskData.title}</span>
                <span className={`task-card__due ${due.className}`}><Clock size={12} />{due.label}</span>
            </div>
            <span className="task-card__edit"><Pencil size={14} /></span>
        </div>
    );
};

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
            if (quickNoticesEnabled()) message.success(newStatus ? t('task.markedDone') : t('task.markedNotDone'));
            loadTask();
        } else {
            setIsDone(!newStatus); // the server refused: put it back
            message.error(res.message || t('common.error'));
        }
    };

    const due = dueInfo(taskData.dueDate, isDone, t);

    return (
        <div
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition }}
            className={`task-card ${isDone ? 'task-card--done' : ''} ${isDragging ? 'task-card--dragging' : ''}`}
        >
            <Tooltip title={isDone ? t('task.markNotDone') : t('task.markDone')}>
                <Checkbox checked={isDone} disabled={saving} onChange={onChangeStatus} />
            </Tooltip>

            <div className="task-card__body" {...listeners} {...attributes}>
                <span className="task-card__title">{taskData.title}</span>
                <span className={`task-card__due ${due.className}`}>
                    <Clock size={12} />
                    {due.label}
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
