import { Button, Col, Empty, Row, Skeleton, Tooltip } from "antd";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { AlertTriangle, CheckCircle2, Clock, KanbanSquare, PlayCircle, Target } from "lucide-react";
import { useGoals } from "../hooks/useGoals";
import { getAllTasksOfUserAPI } from "../services/api.me.service";
import { TaskWithGoal } from "../types/TaskType";
import { getGoalStatus, GoalStatusKey, matchesStatusFilter, STATUS_COLORS } from "../utils/goalStatus";
import { useI18n } from "../i18n/LanguageContext";
import { MessageKey } from "../i18n/messages";

const DUE_WINDOW_DAYS = 7;
const MAX_DUE_TASKS = 8;
// most urgent first, same order as the goal list
const STATUS_ROWS: GoalStatusKey[] = ['overdue', 'dueSoon', 'inProgress', 'notStarted', 'done'];
const NO_LABEL_COLOR = '#8c8c8c';

interface LabelStat {
    id: number;
    name: string;
    color: string;
    goalCount: number;
    averageProgress: number;
}

const percent = (part: number, total: number) => (total === 0 ? 0 : Math.round((part / total) * 100));

const daysUntil = (date: string) => dayjs(date).startOf('day').diff(dayjs().startOf('day'), 'day');

// Thin horizontal bar; the value is always written next to it, so color is never the only cue.
// w-full (not flex-1) so it fills a row without stretching in height inside a column.
const Bar = ({ value, color }: { value: number; color: string }) => (
    <div className="w-full min-w-0 h-2 rounded-full bg-[var(--surface-2)]">
        <div
            className="h-full rounded-full transition-[width] duration-300"
            style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }}
        />
    </div>
);

const StatTile = ({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) => (
    <div className="flex items-center h-full gap-3 p-4 panel">
        <span className="grid w-10 h-10 rounded-xl place-items-center shrink-0"
            style={{ color, backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)` }}>
            {icon}
        </span>
        <div className="flex flex-col min-w-0">
            <span className="text-sm text-[var(--text-muted)] truncate">{label}</span>
            <strong className="text-2xl font-semibold leading-tight text-[var(--text-color)]">{value}</strong>
        </div>
    </div>
);

const Card = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
    <section className="flex flex-col h-full gap-4 p-4 panel">
        <div>
            <h2 className="m-0 text-base font-semibold text-[var(--text-color)]">{title}</h2>
            {hint && <p className="mt-0.5 mb-0 text-xs text-[var(--text-muted)]">{hint}</p>}
        </div>
        {children}
    </section>
);

// Overview of the user's goals and tasks (decision Q1 in docs/PLAN.md)
const Analytics = () => {
    const { t } = useI18n();
    const navigate = useNavigate();
    const { goals, loading: goalsLoading } = useGoals();
    const [tasks, setTasks] = useState<TaskWithGoal[]>([]);
    const [tasksLoading, setTasksLoading] = useState(true);

    const loadTasks = useCallback(async () => {
        const res = await getAllTasksOfUserAPI();
        if (Array.isArray(res.data)) setTasks(res.data);
        setTasksLoading(false);
    }, []);

    useEffect(() => { loadTasks(); }, [loadTasks]);

    const statusCounts = useMemo(() => {
        const counts: Record<GoalStatusKey, number> = { done: 0, overdue: 0, dueSoon: 0, inProgress: 0, notStarted: 0 };
        goals.forEach(goal => counts[getGoalStatus(goal)]++);
        return counts;
    }, [goals]);

    const activeCount = useMemo(
        () => STATUS_ROWS.filter(status => matchesStatusFilter(status, 'active')).reduce((sum, status) => sum + statusCounts[status], 0),
        [statusCounts],
    );

    const doneTasks = tasks.filter(task => task.isDone).length;
    const completionRate = percent(doneTasks, tasks.length);

    const labelStats = useMemo<LabelStat[]>(() => {
        const map = new Map<number, { name: string; color: string; goalCount: number; progressSum: number }>();
        let unlabeled = { goalCount: 0, progressSum: 0 };

        goals.forEach(goal => {
            if (goal.goalTypes.length === 0) {
                unlabeled = { goalCount: unlabeled.goalCount + 1, progressSum: unlabeled.progressSum + goal.progress };
                return;
            }
            // a goal with several labels counts toward each of them
            goal.goalTypes.forEach(({ idTypeGoal, typeofGoal }) => {
                const stat = map.get(idTypeGoal) ?? {
                    name: typeofGoal?.nameType ?? '',
                    color: typeofGoal?.theme || NO_LABEL_COLOR,
                    goalCount: 0,
                    progressSum: 0,
                };
                stat.goalCount++;
                stat.progressSum += goal.progress;
                map.set(idTypeGoal, stat);
            });
        });

        const stats: LabelStat[] = [...map.entries()]
            .map(([id, stat]) => ({
                id,
                name: stat.name,
                color: stat.color,
                goalCount: stat.goalCount,
                averageProgress: Math.round(stat.progressSum / stat.goalCount),
            }))
            .sort((a, b) => b.averageProgress - a.averageProgress || a.name.localeCompare(b.name));

        if (unlabeled.goalCount > 0) {
            stats.push({
                id: -1,
                name: t('analytics.noLabel'),
                color: NO_LABEL_COLOR,
                goalCount: unlabeled.goalCount,
                averageProgress: Math.round(unlabeled.progressSum / unlabeled.goalCount),
            });
        }
        return stats;
    }, [goals, t]);

    const dueSoonTasks = useMemo(() => tasks
        .filter(task => {
            if (task.isDone) return false;
            const days = daysUntil(task.dueDate);
            return days >= 0 && days <= DUE_WINDOW_DAYS;
        })
        .sort((a, b) => dayjs(a.dueDate).valueOf() - dayjs(b.dueDate).valueOf()),
    [tasks]);

    if (goalsLoading || tasksLoading) {
        return <Skeleton active paragraph={{ rows: 10 }} />;
    }

    const header = (
        <div className="page-toolbar">
            <div>
                <h1 className="page-title">{t('analytics.title')}</h1>
                <p className="page-subtitle">{t('analytics.subtitle')}</p>
            </div>
        </div>
    );

    if (goals.length === 0) {
        return (
            <>
                {header}
                <div className="py-10 panel">
                    <Empty
                        description={
                            <div className="flex flex-col gap-1">
                                <strong className="text-[var(--text-color)]">{t('analytics.emptyTitle')}</strong>
                                <span className="text-[var(--text-muted)]">{t('analytics.emptyHint')}</span>
                            </div>
                        }
                    >
                        <Button type="primary" onClick={() => navigate('/goal')}>{t('analytics.goToGoals')}</Button>
                    </Empty>
                </div>
            </>
        );
    }

    return (
        <>
            {header}

            <Row gutter={[16, 16]} className="mb-4">
                <Col xs={12} lg={6}>
                    <StatTile icon={<Target size={20} />} label={t('analytics.totalGoals')} value={goals.length} color="var(--accent)" />
                </Col>
                <Col xs={12} lg={6}>
                    <StatTile icon={<PlayCircle size={20} />} label={t('analytics.activeGoals')} value={activeCount} color={STATUS_COLORS.inProgress} />
                </Col>
                <Col xs={12} lg={6}>
                    <StatTile icon={<CheckCircle2 size={20} />} label={t('analytics.doneGoals')} value={statusCounts.done} color={STATUS_COLORS.done} />
                </Col>
                <Col xs={12} lg={6}>
                    <StatTile icon={<AlertTriangle size={20} />} label={t('analytics.overdueGoals')} value={statusCounts.overdue} color={STATUS_COLORS.overdue} />
                </Col>
            </Row>

            <Row gutter={[16, 16]} className="mb-4">
                <Col xs={24} lg={14}>
                    <Card title={t('analytics.goalsByStatus')}>
                        <div className="flex flex-col gap-3">
                            {STATUS_ROWS.map(status => {
                                const count = statusCounts[status];
                                const share = percent(count, goals.length);
                                return (
                                    <Tooltip key={status} title={t('analytics.goalCount', { count, percent: share })} placement="topLeft">
                                        <div className="flex items-center gap-3 py-0.5">
                                            <span className="inline-flex items-center w-32 gap-2 text-sm shrink-0 text-[var(--text-secondary)]">
                                                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: STATUS_COLORS[status] }} />
                                                <span className="truncate">{t(`status.${status}` as MessageKey)}</span>
                                            </span>
                                            <Bar value={share} color={STATUS_COLORS[status]} />
                                            <span className="w-16 text-sm text-right tabular-nums shrink-0 text-[var(--text-color)]">
                                                {count} <span className="text-[var(--text-muted)]">· {share}%</span>
                                            </span>
                                        </div>
                                    </Tooltip>
                                );
                            })}
                        </div>
                    </Card>
                </Col>
                <Col xs={24} lg={10}>
                    <Card title={t('analytics.taskCompletion')}>
                        {tasks.length === 0 ? (
                            <p className="m-0 text-sm text-[var(--text-muted)]">{t('analytics.noTasks')}</p>
                        ) : (
                            <div className="flex flex-col justify-center flex-1 gap-3">
                                <strong className="text-4xl font-semibold leading-none text-[var(--text-color)]">{completionRate}%</strong>
                                <Bar value={completionRate} color={STATUS_COLORS.done} />
                                <span className="text-sm text-[var(--text-muted)]">
                                    {t('board.tasksDone', { done: doneTasks, total: tasks.length })}
                                </span>
                            </div>
                        )}
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                    <Card title={t('analytics.progressByLabel')} hint={t('analytics.progressByLabelHint')}>
                        <div className="flex flex-col gap-3">
                            {labelStats.map(stat => (
                                <Tooltip key={stat.id} title={t('analytics.labelGoals', { count: stat.goalCount, value: stat.averageProgress })} placement="topLeft">
                                    <div className="flex items-center gap-3 py-0.5">
                                        <span className="inline-flex items-center w-32 gap-2 text-sm shrink-0 text-[var(--text-secondary)]">
                                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: stat.color }} />
                                            <span className="truncate">{stat.name}</span>
                                        </span>
                                        {/* one hue for every bar: the length is the value, the dot is the label */}
                                        <Bar value={stat.averageProgress} color="var(--accent)" />
                                        <span className="w-12 text-sm text-right tabular-nums shrink-0 text-[var(--text-color)]">
                                            {stat.averageProgress}%
                                        </span>
                                    </div>
                                </Tooltip>
                            ))}
                        </div>
                    </Card>
                </Col>
                <Col xs={24} lg={12}>
                    <Card title={t('analytics.dueThisWeek')}>
                        {dueSoonTasks.length === 0 ? (
                            <p className="m-0 text-sm text-[var(--text-muted)]">{t('analytics.dueThisWeekEmpty')}</p>
                        ) : (
                            <div className="flex flex-col -mx-4 -mb-4">
                                {dueSoonTasks.slice(0, MAX_DUE_TASKS).map(task => {
                                    const days = daysUntil(task.dueDate);
                                    return (
                                        <div key={task.idTask}
                                            className="flex items-center gap-3 px-4 py-2.5 border-t border-[var(--border-default)]">
                                            <div className="flex flex-col flex-1 min-w-0 gap-0.5">
                                                <span className="text-sm truncate text-[var(--text-color)]">{task.title}</span>
                                                <Link to={`/goal/${task.goal.idGoal}/tasks`}
                                                    className="inline-flex items-center gap-1 text-xs truncate text-[var(--text-muted)] hover:underline">
                                                    <KanbanSquare size={12} /> {task.goal.title}
                                                </Link>
                                            </div>
                                            <span className="inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap"
                                                style={{ color: days === 0 ? STATUS_COLORS.dueSoon : 'var(--text-secondary)' }}>
                                                <Clock size={12} />
                                                {days === 0 ? t('task.dueToday') : t('analytics.dueInDays', { count: days })}
                                                <span className="text-[var(--text-muted)] font-normal">· {dayjs(task.dueDate).format('DD/MM')}</span>
                                            </span>
                                        </div>
                                    );
                                })}
                                <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--border-default)]">
                                    <span className="text-xs text-[var(--text-muted)]">
                                        {dueSoonTasks.length > MAX_DUE_TASKS && t('analytics.moreTasks', { count: dueSoonTasks.length - MAX_DUE_TASKS })}
                                    </span>
                                    <Button type="link" size="small" onClick={() => navigate('/tasks')}>{t('analytics.seeAllTasks')}</Button>
                                </div>
                            </div>
                        )}
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default Analytics;
