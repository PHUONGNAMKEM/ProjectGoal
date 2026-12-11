import { useSearchParams } from "react-router-dom";
import { DEFAULT_GOAL_FILTERS, GoalFilters, GoalSort, GoalStatusFilter } from "../../../utils/goalStatus";

const STATUSES: GoalStatusFilter[] = ['all', 'active', 'dueSoon', 'done', 'overdue'];
const SORTS: GoalSort[] = ['deadline', 'newest', 'progress', 'title'];

// Filters live in the URL (?status=done&q=...), so they survive navigation and can be shared
export const useGoalFilters = (): [GoalFilters, (filters: GoalFilters) => void] => {
    const [params, setParams] = useSearchParams();

    const status = params.get('status') as GoalStatusFilter;
    const sort = params.get('sort') as GoalSort;
    const filters: GoalFilters = {
        status: STATUSES.includes(status) ? status : DEFAULT_GOAL_FILTERS.status,
        search: params.get('q') ?? '',
        labelIds: (params.get('labels') ?? '').split(',').map(Number).filter(n => Number.isInteger(n) && n > 0),
        sort: SORTS.includes(sort) ? sort : DEFAULT_GOAL_FILTERS.sort,
    };

    const setFilters = (next: GoalFilters) => {
        const query = new URLSearchParams();
        if (next.status !== DEFAULT_GOAL_FILTERS.status) query.set('status', next.status);
        if (next.search) query.set('q', next.search);
        if (next.labelIds.length) query.set('labels', next.labelIds.join(','));
        if (next.sort !== DEFAULT_GOAL_FILTERS.sort) query.set('sort', next.sort);
        setParams(query, { replace: true });
    };

    return [filters, setFilters];
};
