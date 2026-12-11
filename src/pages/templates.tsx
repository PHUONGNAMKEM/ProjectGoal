import { Col, Input, Row, Segmented } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useMemo, useState } from "react";
import { Lightbulb } from "lucide-react";
import { CATEGORY_META, GOAL_TEMPLATES, GoalTemplate, suggestTemplates, TemplateCategory } from "../templates/goalTemplates";
import TemplateCard from "../components/template/TemplateCard";
import TemplatePreviewModal from "../components/template/TemplatePreviewModal";
import { useGoals } from "../hooks/useGoals";
import { normalizeText } from "../utils/goalStatus";
import { useI18n } from "../i18n/LanguageContext";

const TemplatesPage = () => {
    const { t, lt } = useI18n();
    const { goals, loading } = useGoals();
    const [category, setCategory] = useState<TemplateCategory | 'all'>('all');
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState<GoalTemplate | null>(null);

    const suggestions = useMemo(() => (loading ? [] : suggestTemplates(goals, 3)), [goals, loading]);
    const suggestedIds = new Set(suggestions.map(s => s.id));

    const visible = GOAL_TEMPLATES.filter(tpl => {
        if (category !== 'all' && tpl.category !== category) return false;
        if (!search.trim()) return true;
        const text = normalizeText([lt(tpl.title), lt(tpl.description), lt(CATEGORY_META[tpl.category].label)].join(' '));
        return normalizeText(search).split(/\s+/).every(word => text.includes(word));
    });

    return (
        <>
            <div className="page-toolbar">
                <div>
                    <h1 className="page-title">{t('template.pageTitle')}</h1>
                    <p className="page-subtitle">{t('template.pageSubtitle')}</p>
                </div>
            </div>

            {suggestions.length > 0 && (
                <section className="p-4 mb-6 border rounded-2xl border-[var(--border-default)] bg-[var(--accent-soft)]">
                    <h2 className="flex items-center gap-2 mt-0 mb-1 text-base font-semibold text-[var(--text-color)]">
                        <Lightbulb size={18} className="text-[#fa8c16]" /> {t('template.suggestedTitle')}
                    </h2>
                    <p className="mt-0 mb-3 text-sm text-[var(--text-secondary)]">
                        {goals.length > 0 ? t('template.suggestedHintGoals') : t('template.suggestedHintNew')}
                    </p>
                    <Row gutter={[16, 16]}>
                        {suggestions.map(tpl => (
                            <Col xs={24} md={12} xl={8} key={tpl.id}>
                                <TemplateCard template={tpl} onSelect={setSelected} suggested />
                            </Col>
                        ))}
                    </Row>
                </section>
            )}

            <div className="flex flex-wrap items-center gap-3 mb-4">
                <div className="overflow-x-auto">
                    <Segmented
                        value={category}
                        onChange={(value) => setCategory(value as TemplateCategory | 'all')}
                        options={[
                            { value: 'all', label: t('filter.all') },
                            ...(Object.keys(CATEGORY_META) as TemplateCategory[]).map(key => ({
                                value: key,
                                label: lt(CATEGORY_META[key].label),
                            })),
                        ]}
                    />
                </div>
                <Input
                    allowClear
                    prefix={<SearchOutlined />}
                    placeholder={t('template.searchPlaceholder')}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ width: 260 }}
                />
            </div>

            <Row gutter={[16, 16]}>
                {visible.map(tpl => (
                    <Col xs={24} md={12} xl={8} key={tpl.id}>
                        <TemplateCard template={tpl} onSelect={setSelected} suggested={suggestedIds.has(tpl.id)} />
                    </Col>
                ))}
            </Row>
            {visible.length === 0 && (
                <p className="py-10 text-center text-[var(--text-muted)]">{t('template.noMatch')}</p>
            )}

            <TemplatePreviewModal template={selected} onClose={() => setSelected(null)} />
        </>
    );
};

export default TemplatesPage;
