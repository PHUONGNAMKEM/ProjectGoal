import { DatePicker, Input, Modal, notification } from "antd";
import { useEffect, useMemo, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { useNavigate } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { CATEGORY_META, GoalTemplate, templateTaskCount } from "../../templates/goalTemplates";
import { createGoalFromTemplateAPI } from "../../services/api.me.service";
import { useI18n } from "../../i18n/LanguageContext";
import { CATEGORY_ICONS } from "./TemplateCard";

interface TemplatePreviewModalProps {
    template: GoalTemplate | null;
    onClose: () => void;
    onCreated?: () => void;
}

// Shows every list and task of a template, lets the user adjust title and dates, then creates the goal
const TemplatePreviewModal = ({ template, onClose, onCreated }: TemplatePreviewModalProps) => {
    const { t, lt, language } = useI18n();
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [startDate, setStartDate] = useState<Dayjs>(dayjs().startOf('day'));
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        if (template) {
            setTitle(lt(template.title));
            setStartDate(dayjs().startOf('day'));
        }
    }, [template?.id, language]);

    const endDate = useMemo(
        () => startDate.add(template?.durationDays ?? 0, 'day'),
        [startDate, template?.durationDays]
    );

    if (!template) return null;
    const category = CATEGORY_META[template.category];

    // same rule as the server: a task is never due after the goal ends
    const dueDateOf = (day: number) => {
        const due = startDate.add(day, 'day');
        return due.isAfter(endDate) ? endDate : due;
    };

    const handleCreate = async () => {
        if (!title.trim()) {
            notification.error({ message: t('form.missingFields'), description: t('form.titleRequired') });
            return;
        }

        setCreating(true);
        const res = await createGoalFromTemplateAPI({
            title: title.trim(),
            description: `<p>${lt(template.description)}</p>`,
            startDate: startDate.format('YYYY-MM-DD'),
            endDate: endDate.format('YYYY-MM-DD'),
            cardColor: template.color,
            label: { name: lt(category.label), color: category.color },
            columns: template.columns.map(column => ({
                title: lt(column.title),
                tasks: column.tasks.map(task => ({ title: lt(task.title), dueInDays: task.day })),
            })),
        });
        setCreating(false);

        if (res.data) {
            notification.success({ message: t('template.created'), description: t('template.createdHint') });
            onCreated?.();
            onClose();
            navigate(`/goal/${res.data.idGoal}/tasks`);
        } else {
            notification.error({ message: t('goal.createFailed'), description: res.message });
        }
    };

    return (
        <Modal
            open={!!template}
            onCancel={onClose}
            onOk={handleCreate}
            okText={t('template.createGoal')}
            cancelText={t('common.cancel')}
            confirmLoading={creating}
            width={880}
            title={
                <span className="inline-flex items-center gap-2">
                    <span style={{ color: category.color }}>{CATEGORY_ICONS[template.category]}</span>
                    {lt(template.title)}
                </span>
            }
        >
            <p className="mt-1 text-[var(--text-secondary)]">{lt(template.description)}</p>

            <div className="grid gap-3 mb-4 md:grid-cols-3">
                <label className="flex flex-col gap-1.5 md:col-span-1">
                    <span className="text-sm font-medium text-[var(--text-secondary)]">{t('form.title')}</span>
                    <Input value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />
                </label>
                <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium text-[var(--text-secondary)]">{t('form.startDate')}</span>
                    <DatePicker
                        value={startDate}
                        allowClear={false}
                        format="DD/MM/YYYY"
                        onChange={(date) => date && setStartDate(date.startOf('day'))}
                        disabledDate={(day) => day.isBefore(dayjs(), 'day')}
                    />
                </label>
                <div className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium text-[var(--text-secondary)]">{t('form.endDate')}</span>
                    <div className="flex items-center h-8 gap-2 px-3 rounded-lg bg-[var(--surface-2)] text-[var(--text-color)]">
                        <CalendarDays size={15} />
                        {endDate.format('DD/MM/YYYY')}
                        <span className="text-xs text-[var(--text-muted)]">({t('template.days', { count: template.durationDays })})</span>
                    </div>
                </div>
            </div>

            <p className="mb-2 text-sm font-medium text-[var(--text-secondary)]">
                {t('template.includes', { lists: template.columns.length, tasks: templateTaskCount(template) })}
            </p>
            <div className="flex gap-3 pb-2 overflow-x-auto">
                {template.columns.map((column, index) => (
                    <div key={index} className="flex flex-col gap-2 p-3 rounded-xl shrink-0 w-64 bg-[var(--surface-2)] border border-[var(--border-default)]">
                        <strong className="text-sm text-[var(--text-color)]">{lt(column.title)}</strong>
                        {column.tasks.map((task, taskIndex) => (
                            <div key={taskIndex} className="flex flex-col gap-0.5 p-2 rounded-lg bg-[var(--surface-3)] border border-[var(--border-default)]">
                                <span className="text-sm text-[var(--text-color)]">{lt(task.title)}</span>
                                <span className="text-xs text-[var(--text-muted)]">
                                    {t('task.dueOn', { date: dueDateOf(task.day).format('DD/MM') })}
                                </span>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </Modal>
    );
};

export default TemplatePreviewModal;
