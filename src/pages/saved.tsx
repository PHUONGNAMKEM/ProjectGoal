import { Button, Skeleton } from "antd";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Bookmark } from "lucide-react";
import GoalGrid from "../components/goal/goalList/GoalGrid";
import { useGoals } from "../hooks/useGoals";
import { filterAndSortGoals, DEFAULT_GOAL_FILTERS } from "../utils/goalStatus";
import { useI18n } from "../i18n/LanguageContext";

// Goals the user saved with the bookmark button
const SavedPage = () => {
    const { t } = useI18n();
    const navigate = useNavigate();
    const { goals, labels, loading, loadGoals, loadLabels } = useGoals();

    const savedGoals = useMemo(
        () => filterAndSortGoals(goals.filter(g => g.isBookmarked), DEFAULT_GOAL_FILTERS),
        [goals]
    );

    return (
        <>
            <div className="page-toolbar">
                <div>
                    <h1 className="page-title">{t('saved.title')}</h1>
                    <p className="page-subtitle">{t('saved.subtitle', { count: savedGoals.length })}</p>
                </div>
            </div>

            {loading ? (
                <Skeleton active paragraph={{ rows: 6 }} />
            ) : savedGoals.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-4 py-12 text-center panel">
                    <span className="grid w-14 h-14 rounded-2xl place-items-center bg-[#fffbe6] text-[#faad14]">
                        <Bookmark size={26} />
                    </span>
                    <h2 className="m-0 text-lg font-semibold text-[var(--text-color)]">{t('saved.emptyTitle')}</h2>
                    <p className="max-w-md m-0 text-[var(--text-muted)]">{t('saved.emptyHint')}</p>
                    <Button type="primary" className="mt-3" onClick={() => navigate('/goal')}>{t('saved.browseGoals')}</Button>
                </div>
            ) : (
                <GoalGrid
                    goals={savedGoals}
                    allGoals={goals}
                    labels={labels}
                    loadGoals={loadGoals}
                    loadLabels={loadLabels}
                />
            )}
        </>
    );
};

export default SavedPage;
