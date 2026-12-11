import { Button, Col, Empty, Row, Skeleton, Space } from "antd";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutTemplate, Target } from "lucide-react";
import ButtonAddNewGoal from "../components/layout/buttonAddNewGoal/buttonAddNewGoal";
import GoalGrid from "../components/goal/goalList/GoalGrid";
import GoalFilterBar from "../components/goal/goalFilter/GoalFilterBar";
import { useGoalFilters } from "../components/goal/goalFilter/useGoalFilters";
import ApplyColorToAll from "../components/goal/goalAppearance/ApplyColorToAll";
import TemplateCard from "../components/template/TemplateCard";
import TemplatePreviewModal from "../components/template/TemplatePreviewModal";
import { GoalTemplate, suggestTemplates } from "../templates/goalTemplates";
import { useGoals } from "../hooks/useGoals";
import { DEFAULT_GOAL_FILTERS, filterAndSortGoals } from "../utils/goalStatus";
import { useI18n } from "../i18n/LanguageContext";

const GoalPage = () => {
    const { t } = useI18n();
    const navigate = useNavigate();
    const { goals, labels, loading, loadGoals, loadLabels } = useGoals();
    const [filters, setFilters] = useGoalFilters();
    const [template, setTemplate] = useState<GoalTemplate | null>(null);

    const visibleGoals = useMemo(() => filterAndSortGoals(goals, filters), [goals, filters]);
    const suggestions = useMemo(() => suggestTemplates(goals, 3), [goals]);

    return (
        <>
            <div className="page-toolbar">
                <div>
                    <h1 className="page-title">{t('goalPage.title')}</h1>
                    <p className="page-subtitle">{t('goalPage.subtitle', { count: goals.length })}</p>
                </div>
                <Space wrap>
                    <ApplyColorToAll goalCount={goals.length} onApplied={loadGoals} />
                    <Button icon={<LayoutTemplate size={15} />} onClick={() => navigate('/templates')}>
                        {t('template.useTemplate')}
                    </Button>
                    <ButtonAddNewGoal loadGoal={loadGoals} />
                </Space>
            </div>

            {loading ? (
                <Skeleton active paragraph={{ rows: 6 }} />
            ) : goals.length === 0 ? (
                // First visit: explain and suggest templates
                <div className="flex flex-col items-center gap-2 px-4 py-10 text-center panel">
                    <span className="grid w-14 h-14 rounded-2xl place-items-center bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Target size={28} />
                    </span>
                    <h2 className="m-0 text-lg font-semibold text-[var(--text-color)]">{t('goalPage.emptyTitle')}</h2>
                    <p className="max-w-md m-0 text-[var(--text-muted)]">{t('goalPage.emptyHint')}</p>
                    <Row gutter={[16, 16]} className="w-full mt-6 text-left">
                        {suggestions.map(tpl => (
                            <Col xs={24} md={12} xl={8} key={tpl.id}>
                                <TemplateCard template={tpl} onSelect={setTemplate} suggested />
                            </Col>
                        ))}
                    </Row>
                    <Button type="link" onClick={() => navigate('/templates')}>{t('template.seeAll')}</Button>
                </div>
            ) : (
                <>
                    <GoalFilterBar
                        goals={goals}
                        labels={labels}
                        filters={filters}
                        onChange={setFilters}
                        shownCount={visibleGoals.length}
                    />
                    {visibleGoals.length === 0 ? (
                        <Empty className="py-10" description={t('filter.noMatch')}>
                            <Button onClick={() => setFilters({ ...DEFAULT_GOAL_FILTERS, sort: filters.sort })}>
                                {t('filter.clear')}
                            </Button>
                        </Empty>
                    ) : (
                        <GoalGrid
                            goals={visibleGoals}
                            allGoals={goals}
                            labels={labels}
                            loadGoals={loadGoals}
                            loadLabels={loadLabels}
                        />
                    )}
                </>
            )}

            <TemplatePreviewModal template={template} onClose={() => setTemplate(null)} onCreated={loadGoals} />
        </>
    );
}

export default GoalPage;
