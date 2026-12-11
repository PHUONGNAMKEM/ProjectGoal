import { Checkbox, Empty, Input, message, Segmented, Select, Skeleton } from "antd";
import { quickNoticesEnabled } from "../utils/quickNotice";
import { SearchOutlined } from "@ant-design/icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import { Clock, KanbanSquare } from "lucide-react";
import { changeStatusTask, getAllTasksOfUserAPI } from "../services/api.me.service";
import { TaskWithGoal } from "../types/TaskType";
import { normalizeText } from "../utils/goalStatus";
import { useI18n } from "../i18n/LanguageContext";
import { MessageKey } from "../i18n/messages";

type TaskFilter = 'all' | 'today' | 'upcoming' | 'overdue' | 'done';
const FILTERS: TaskFilter[] = ['all', 'today', 'upcoming', 'overdue', 'done'];

const taskBucket = (task: TaskWithGoal): Exclude<TaskFilter, 'all'> => {
    if (task.isDone) return 'done';
    const days = dayjs(task.dueDate).startOf('day').diff(dayjs().startOf('day'), 'day');
    if (days < 0) return 'overdue';
    if (days === 0) return 'today';
    return 'upcoming';
};

const BUCKET_COLORS: Record<Exclude<TaskFilter, 'all'>, string> = {
    today: '#fa8c16',
    upcoming: '#1677ff',
    overdue: '#ff4d4f',
    done: '#52c41a',
};

// Every task of every goal, to see what to do today and what is late
const AllTasksPage = () => {
    const { t } = useI18n();
    const [tasks, setTasks] = useState<TaskWithGoal[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<TaskFilter>('all');
    const [search, setSearch] = useState('');
    const [goalId, setGoalId] = useState<number | undefined>();

    const loadTasks = useCallback(async () => {
        const res = await getAllTasksOfUserAPI();
        if (Array.isArray(res.data)) setTasks(res.data);
        setLoading(false);
    }, []);

    useEffect(() => { loadTasks(); }, [loadTasks]);

    const counts = useMemo(() => {
        const result: Record<TaskFilter, number> = { all: tasks.length, today: 0, upcoming: 0, overdue: 0, done: 0 };
        tasks.forEach(task => result[taskBucket(task)]++);
        return result;
    }, [tasks]);

    const goals = useMemo(() => {
        const map = new Map<number, string>();
        tasks.forEach(task => map.set(task.goal.idGoal, task.goal.title));
        return [...map.entries()].map(([value, label]) => ({ value, label }));
    }, [tasks]);

    const visible = useMemo(() => {
        const words = normalizeText(search).split(/\s+/).filter(Boolean);
        return tasks
            .filter(task => filter === 'all' || taskBucket(task) === filter)
            .filter(task => !goalId || task.goal.idGoal === goalId)
            .filter(task => {
                if (words.length === 0) return true;
                const text = normalizeText(`${task.title} ${task.goal.title} ${task.column?.title ?? ''}`);
                return words.every(word => text.includes(word));
            })
            .sort((a, b) => {
                // open tasks first (earliest due first), done tasks last
                if (a.isDone !== b.isDone) return a.isDone ? 1 : -1;
                return dayjs(a.dueDate).valueOf() - dayjs(b.dueDate).valueOf();
            });
    }, [tasks, filter, goalId, search]);

    const toggle = async (task: TaskWithGoal, isDone: boolean) => {
        setTasks(list => list.map(item => item.idTask === task.idTask ? { ...item, isDone } : item));
        const res = await changeStatusTask(task.idGoal, task.idTask, isDone);
        if (res.data) {
            if (quickNoticesEnabled()) message.success(isDone ? t('task.markedDone') : t('task.markedNotDone'));
        } else {
            setTasks(list => list.map(item => item.idTask === task.idTask ? { ...item, isDone: !isDone } : item));
            message.error(res.message || t('common.error'));
        }
    };

    return (
        <>
            <div className="page-toolbar">
                <div>
                    <h1 className="page-title">{t('tasksPage.title')}</h1>
                    <p className="page-subtitle">{t('tasksPage.subtitle', { open: tasks.length - counts.done, total: tasks.length })}</p>
                </div>
            </div>

            <div className="flex flex-col gap-3 p-3 mb-4 panel">
                <div className="overflow-x-auto">
                    <Segmented
                        value={filter}
                        onChange={(value) => setFilter(value as TaskFilter)}
                        options={FILTERS.map(key => ({
                            value: key,
                            label: (
                                <span className="inline-flex items-center gap-2 px-1">
                                    {key !== 'all' && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: BUCKET_COLORS[key] }} />}
                                    {t(`tasksPage.filter.${key}` as MessageKey)}
                                    <span className="px-1.5 text-xs rounded-full bg-[var(--surface-2)] text-[var(--text-secondary)]">{counts[key]}</span>
                                </span>
                            ),
                        }))}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    <Input
                        allowClear
                        prefix={<SearchOutlined />}
                        placeholder={t('tasksPage.searchPlaceholder')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ width: 280 }}
                    />
                    <Select
                        allowClear
                        placeholder={t('tasksPage.allGoals')}
                        value={goalId}
                        onChange={setGoalId}
                        options={goals}
                        style={{ minWidth: 220 }}
                    />
                </div>
            </div>

            {loading ? (
                <Skeleton active paragraph={{ rows: 6 }} />
            ) : visible.length === 0 ? (
                <Empty className="py-10" description={tasks.length === 0 ? t('tasksPage.empty') : t('filter.noMatch')} />
            ) : (
                <div className="flex flex-col overflow-hidden panel">
                    {visible.map(task => {
                        const bucket = taskBucket(task);
                        return (
                            <div key={task.idTask}
                                className="flex items-center gap-3 px-4 py-3 border-b last:border-b-0 border-[var(--border-default)] hover:bg-[var(--surface-hover)]">
                                <Checkbox checked={task.isDone} onChange={(e) => toggle(task, e.target.checked)} />
                                <div className="flex flex-col flex-1 min-w-0 gap-0.5">
                                    <span className={`text-sm ${task.isDone ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-color)]'}`}>
                                        {task.title}
                                    </span>
                                    <span className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--text-muted)]">
                                        <Link to={`/goal/${task.goal.idGoal}/tasks`} className="inline-flex items-center gap-1 hover:underline">
                                            <KanbanSquare size={12} /> {task.goal.title}
                                        </Link>
                                        {task.column && <span>· {task.column.title}</span>}
                                    </span>
                                </div>
                                <span className="inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap"
                                    style={{ color: bucket === 'upcoming' ? 'var(--text-secondary)' : BUCKET_COLORS[bucket] }}>
                                    <Clock size={12} />
                                    {bucket === 'today' ? t('task.dueToday') : dayjs(task.dueDate).format('DD/MM/YYYY')}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </>
    );
};

export default AllTasksPage;
