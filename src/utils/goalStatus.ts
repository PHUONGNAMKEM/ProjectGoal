import dayjs, { Dayjs } from "dayjs";
import { GoalType } from "../types/Goal/GoalType";

/**
 * Status of a goal, computed from its progress and dates
 * (the status column in the database is only refreshed when tasks change).
 */
export type GoalStatusKey = 'done' | 'overdue' | 'dueSoon' | 'inProgress' | 'notStarted';

// Filter groups shown in the goal filter bar
export type GoalStatusFilter = 'all' | 'active' | 'dueSoon' | 'done' | 'overdue';

export const DUE_SOON_DAYS = 3;

export const STATUS_COLORS: Record<GoalStatusKey, string> = {
    done: '#52c41a',
    overdue: '#ff4d4f',
    dueSoon: '#fa8c16',
    inProgress: '#1677ff',
    notStarted: '#8c8c8c',
};

// Whole days left until the end date (0 = ends today, negative = passed)
export const getDaysLeft = (endDate: string, now: Dayjs = dayjs()) =>
    dayjs(endDate).startOf('day').diff(now.startOf('day'), 'day');

export const getGoalStatus = (goal: Pick<GoalType, 'progress' | 'startDate' | 'endDate'>, now: Dayjs = dayjs()): GoalStatusKey => {
    if (goal.progress >= 100) return 'done';
    const daysLeft = getDaysLeft(goal.endDate, now);
    if (daysLeft < 0) return 'overdue';
    if (dayjs(goal.startDate).startOf('day').isAfter(now)) return 'notStarted';
    if (daysLeft < DUE_SOON_DAYS) return 'dueSoon';
    return 'inProgress';
};

export const matchesStatusFilter = (status: GoalStatusKey, filter: GoalStatusFilter) => {
    switch (filter) {
        case 'all': return true;
        case 'active': return status === 'inProgress' || status === 'dueSoon' || status === 'notStarted';
        case 'dueSoon': return status === 'dueSoon';
        case 'done': return status === 'done';
        case 'overdue': return status === 'overdue';
    }
};

export const countByStatusFilter = (goals: GoalType[]): Record<GoalStatusFilter, number> => {
    const counts: Record<GoalStatusFilter, number> = { all: 0, active: 0, dueSoon: 0, done: 0, overdue: 0 };
    for (const goal of goals) {
        const status = getGoalStatus(goal);
        (Object.keys(counts) as GoalStatusFilter[]).forEach(filter => {
            if (matchesStatusFilter(status, filter)) counts[filter]++;
        });
    }
    return counts;
};

// Lowercase, no Vietnamese accents: "Học Tiếng Anh" -> "hoc tieng anh"
export const normalizeText = (text: string) =>
    text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

export const stripHtml = (html: string) => {
    if (!html) return '';
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
};

export type GoalSort = 'deadline' | 'newest' | 'progress' | 'title';

export interface GoalFilters {
    status: GoalStatusFilter;
    search: string;
    labelIds: number[];
    sort: GoalSort;
}

export const DEFAULT_GOAL_FILTERS: GoalFilters = { status: 'all', search: '', labelIds: [], sort: 'deadline' };

const STATUS_ORDER: Record<GoalStatusKey, number> = { overdue: 0, dueSoon: 1, inProgress: 2, notStarted: 3, done: 4 };

export const filterAndSortGoals = (goals: GoalType[], filters: GoalFilters): GoalType[] => {
    const search = normalizeText(filters.search);

    const result = goals.filter(goal => {
        if (!matchesStatusFilter(getGoalStatus(goal), filters.status)) return false;

        if (filters.labelIds.length > 0) {
            const goalLabelIds = goal.goalTypes.map(gt => gt.idTypeGoal);
            if (!filters.labelIds.some(id => goalLabelIds.includes(id))) return false;
        }

        if (search) {
            const haystack = normalizeText([
                goal.title,
                stripHtml(goal.description),
                ...goal.goalTypes.map(gt => gt.typeofGoal?.nameType ?? ''),
            ].join(' '));
            if (!search.split(/\s+/).every(word => haystack.includes(word))) return false;
        }
        return true;
    });

    return result.sort((a, b) => {
        switch (filters.sort) {
            case 'newest':
                return dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf();
            case 'progress':
                return b.progress - a.progress;
            case 'title':
                return a.title.localeCompare(b.title);
            case 'deadline':
            default: {
                // urgent first: overdue, due soon, running, not started, then done
                const byStatus = STATUS_ORDER[getGoalStatus(a)] - STATUS_ORDER[getGoalStatus(b)];
                if (byStatus !== 0) return byStatus;
                return dayjs(a.endDate).valueOf() - dayjs(b.endDate).valueOf();
            }
        }
    });
};
