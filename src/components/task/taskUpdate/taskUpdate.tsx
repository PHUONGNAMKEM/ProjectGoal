import { Button, Checkbox, DatePicker, Input, Modal, notification, Popconfirm } from "antd";
import { quickNoticesEnabled } from "../../../utils/quickNotice";
import { useEffect, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { Trash2 } from "lucide-react";
import { TaskType } from "../../../types/TaskType";
import { changeStatusTask, deleteTaskAPI, updateTitleTaskAPI } from "../../../services/api.me.service";
import { useI18n } from "../../../i18n/LanguageContext";

interface TaskUpdateProps {
    isModalTaskUpdateOpen: boolean;
    setIsModalTaskUpdateOpen: (open: boolean) => void;
    task: TaskType | null;
    loadTask: () => void;
}

// "Edit task" modal: title, dates, done, delete
const TaskUpdate = ({ isModalTaskUpdateOpen, setIsModalTaskUpdateOpen, task, loadTask }: TaskUpdateProps) => {
    const { t } = useI18n();
    const [title, setTitle] = useState("");
    const [startDate, setStartDate] = useState<Dayjs | null>(dayjs());
    const [endDate, setEndDate] = useState<Dayjs | null>(dayjs().add(3, "day"));
    const [isDone, setIsDone] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (task && isModalTaskUpdateOpen) {
            setTitle(task.title);
            setStartDate(dayjs(task.startDate));
            setEndDate(dayjs(task.dueDate));
            setIsDone(task.isDone);
        }
    }, [task, isModalTaskUpdateOpen]);

    const close = () => setIsModalTaskUpdateOpen(false);
    const today = dayjs().startOf('day');

    const handleUpdateTask = async () => {
        if (!task) return;
        if (!title.trim()) {
            notification.error({ message: t('form.missingFields'), description: t('form.titleRequired') });
            return;
        }
        if (!startDate || !endDate) {
            notification.error({ message: t('form.missingFields'), description: t('task.datesRequired') });
            return;
        }

        setSaving(true);
        const res = await updateTitleTaskAPI(task.idGoal, task.idTask, title.trim(), startDate, endDate);
        if (res?.data && isDone !== task.isDone) {
            await changeStatusTask(task.idGoal, task.idTask, isDone);
        }
        setSaving(false);

        if (res?.data) {
            if (quickNoticesEnabled()) notification.success({ message: t('task.updated') });
            close();
            loadTask();
        } else {
            notification.error({ message: t('task.updateFailed'), description: res?.message });
        }
    }

    const handleDeleteTask = async () => {
        if (!task) return;
        const res = await deleteTaskAPI(task.idGoal, task.idTask);
        if (res?.data) {
            notification.success({ message: t('task.deleted') });
            close();
            loadTask();
        } else {
            notification.error({ message: t('task.deleteFailed'), description: res?.message });
        }
    }

    return (
        <Modal
            title={t('task.editTitle')}
            open={isModalTaskUpdateOpen}
            onOk={handleUpdateTask}
            onCancel={close}
            confirmLoading={saving}
            maskClosable={false}
            okText={t('common.save')}
            cancelText={t('common.cancel')}
        >
            <div className="flex flex-col gap-4 pt-2">
                <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium text-[var(--text-secondary)]">{t('form.title')}</span>
                    <Input.TextArea
                        autoSize={{ minRows: 2, maxRows: 6 }}
                        maxLength={200}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </label>

                <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1.5">
                        <span className="text-sm font-medium text-[var(--text-secondary)]">{t('form.startDate')}</span>
                        <DatePicker
                            value={startDate}
                            format="DD/MM/YYYY"
                            onChange={setStartDate}
                            disabledDate={(day) => !!endDate && day.isAfter(endDate, 'day')}
                            style={{ width: '100%' }}
                        />
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className="text-sm font-medium text-[var(--text-secondary)]">{t('task.dueDate')}</span>
                        <DatePicker
                            value={endDate}
                            format="DD/MM/YYYY"
                            onChange={setEndDate}
                            // no past dates, and not before the start date
                            disabledDate={(day) => day.isBefore(today, 'day') || (!!startDate && day.isBefore(startDate, 'day'))}
                            style={{ width: '100%' }}
                        />
                    </label>
                </div>

                <Checkbox checked={isDone} onChange={(e) => setIsDone(e.target.checked)}>
                    {t('task.markDone')}
                </Checkbox>

                <div>
                    <Popconfirm
                        title={t('task.deleteTitle')}
                        description={t('task.deleteConfirm')}
                        okText={t('common.delete')}
                        cancelText={t('common.cancel')}
                        okButtonProps={{ danger: true }}
                        onConfirm={handleDeleteTask}
                    >
                        <Button danger icon={<Trash2 size={15} />}>{t('task.delete')}</Button>
                    </Popconfirm>
                </div>
            </div>
        </Modal>
    );
}

export default TaskUpdate;
