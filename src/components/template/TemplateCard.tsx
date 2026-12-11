import { Button } from "antd";
import { BookOpen, Briefcase, Clock, GraduationCap, HeartPulse, ListTodo, PiggyBank, Sparkles } from "lucide-react";
import { CATEGORY_META, GoalTemplate, TemplateCategory, templateTaskCount } from "../../templates/goalTemplates";
import { useI18n } from "../../i18n/LanguageContext";
import { MessageKey } from "../../i18n/messages";

export const CATEGORY_ICONS: Record<TemplateCategory, React.ReactNode> = {
    career: <Briefcase size={18} />,
    learning: <BookOpen size={18} />,
    health: <HeartPulse size={18} />,
    finance: <PiggyBank size={18} />,
    personal: <Sparkles size={18} />,
    study: <GraduationCap size={18} />,
};

interface TemplateCardProps {
    template: GoalTemplate;
    onSelect: (template: GoalTemplate) => void;
    suggested?: boolean;
}

const TemplateCard = ({ template, onSelect, suggested = false }: TemplateCardProps) => {
    const { t, lt } = useI18n();
    const category = CATEGORY_META[template.category];

    return (
        <div
            className="flex flex-col h-full gap-3 p-4 border rounded-2xl bg-[var(--surface)] border-[var(--border-default)] shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-hover)] cursor-pointer"
            onClick={() => onSelect(template)}
        >
            <div className="flex items-center justify-between">
                <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                    style={{ color: category.color, backgroundColor: `color-mix(in srgb, ${category.color} 14%, transparent)` }}
                >
                    {CATEGORY_ICONS[template.category]}
                    {lt(category.label)}
                </span>
                {suggested && (
                    <span className="text-xs font-semibold text-[#fa8c16]">★ {t('template.suggested')}</span>
                )}
            </div>

            <h3 className="m-0 text-base font-semibold leading-snug text-[var(--text-color)]">{lt(template.title)}</h3>
            <p className="m-0 text-sm leading-relaxed text-[var(--text-muted)] line-clamp-3">{lt(template.description)}</p>

            <div className="flex flex-wrap gap-3 mt-auto text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1"><Clock size={14} /> {t('template.days', { count: template.durationDays })}</span>
                <span className="inline-flex items-center gap-1"><ListTodo size={14} /> {t('template.tasks', { count: templateTaskCount(template) })}</span>
                <span>{t(`template.level.${template.level}` as MessageKey)}</span>
            </div>

            <Button type="primary" ghost block onClick={(e) => { e.stopPropagation(); onSelect(template); }}>
                {t('template.preview')}
            </Button>
        </div>
    );
};

export default TemplateCard;
