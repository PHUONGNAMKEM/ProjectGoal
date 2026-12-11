import { Button, Input, Segmented, Select } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useMemo } from "react";
import { GoalType } from "../../../types/Goal/GoalType";
import { TypeofGoal } from "../../../types/Goal/TypeofGoal";
import {
    countByStatusFilter, DEFAULT_GOAL_FILTERS, GoalFilters, GoalSort, GoalStatusFilter, STATUS_COLORS
} from "../../../utils/goalStatus";
import { useI18n } from "../../../i18n/LanguageContext";
import { MessageKey } from "../../../i18n/messages";

interface GoalFilterBarProps {
    goals: GoalType[];
    labels: TypeofGoal[];
    filters: GoalFilters;
    onChange: (filters: GoalFilters) => void;
    shownCount: number;
}

const STATUS_FILTERS: { key: GoalStatusFilter; color?: string }[] = [
    { key: 'all' },
    { key: 'active', color: STATUS_COLORS.inProgress },
    { key: 'dueSoon', color: STATUS_COLORS.dueSoon },
    { key: 'done', color: STATUS_COLORS.done },
    { key: 'overdue', color: STATUS_COLORS.overdue },
];

const SORTS: GoalSort[] = ['deadline', 'newest', 'progress', 'title'];

// Status tabs with counts + search + labels + sort
const GoalFilterBar = ({ goals, labels, filters, onChange, shownCount }: GoalFilterBarProps) => {
    const { t } = useI18n();
    const counts = useMemo(() => countByStatusFilter(goals), [goals]);

    // only labels that are used by at least one goal
    const usedLabels = useMemo(() => {
        const used = new Set(goals.flatMap(g => g.goalTypes.map(gt => gt.idTypeGoal)));
        return labels.filter(l => used.has(l.idTypeGoal));
    }, [goals, labels]);

    const isFiltered = filters.status !== 'all' || !!filters.search || filters.labelIds.length > 0;

    return (
        <div className="flex flex-col gap-3 p-3 mb-4 panel">
            <div className="overflow-x-auto">
                <Segmented
                    value={filters.status}
                    onChange={(value) => onChange({ ...filters, status: value as GoalStatusFilter })}
                    options={STATUS_FILTERS.map(({ key, color }) => ({
                        value: key,
                        label: (
                            <span className="inline-flex items-center gap-2 px-1">
                                {color && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />}
                                {t(`filter.${key}` as MessageKey)}
                                <span className="px-1.5 text-xs rounded-full bg-[var(--surface-2)] text-[var(--text-secondary)]">
                                    {counts[key]}
                                </span>
                            </span>
                        ),
                    }))}
                />
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <Input
                    allowClear
                    prefix={<SearchOutlined className="text-[var(--text-muted)]" />}
                    placeholder={t('filter.searchPlaceholder')}
                    value={filters.search}
                    onChange={(e) => onChange({ ...filters, search: e.target.value })}
                    style={{ width: 280 }}
                />
                <Select
                    mode="multiple"
                    allowClear
                    placeholder={t('filter.labels')}
                    value={filters.labelIds}
                    onChange={(labelIds) => onChange({ ...filters, labelIds })}
                    options={usedLabels.map(l => ({
                        value: l.idTypeGoal,
                        label: (
                            <span className="inline-flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.theme || '#1677ff' }} />
                                {l.nameType}
                            </span>
                        ),
                    }))}
                    maxTagCount="responsive"
                    style={{ minWidth: 200, maxWidth: 320 }}
                    notFoundContent={t('filter.noLabels')}
                />
                <Select
                    value={filters.sort}
                    onChange={(sort) => onChange({ ...filters, sort })}
                    options={SORTS.map(sort => ({ value: sort, label: t(`sort.${sort}` as MessageKey) }))}
                    style={{ width: 210 }}
                />
                {isFiltered && (
                    <Button type="link" onClick={() => onChange({ ...DEFAULT_GOAL_FILTERS, sort: filters.sort })}>
                        {t('filter.clear')}
                    </Button>
                )}
                <span className="ml-auto text-sm text-[var(--text-muted)]">
                    {t('filter.showing', { shown: shownCount, total: goals.length })}
                </span>
            </div>
        </div>
    );
};

export default GoalFilterBar;
