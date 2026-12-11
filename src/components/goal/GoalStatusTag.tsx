import { GoalStatusKey, STATUS_COLORS } from "../../utils/goalStatus";
import { useI18n } from "../../i18n/LanguageContext";
import { MessageKey } from "../../i18n/messages";

interface GoalStatusTagProps {
    status: GoalStatusKey;
    // on a dark color / image background
    onDark?: boolean;
}

const GoalStatusTag = ({ status, onDark = false }: GoalStatusTagProps) => {
    const { t } = useI18n();
    const color = STATUS_COLORS[status];

    return (
        <span
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap"
            style={onDark
                ? { color: '#fff', backgroundColor: 'rgba(255,255,255,0.18)' }
                : { color, backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)` }}
        >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
            {t(`status.${status}` as MessageKey)}
        </span>
    );
};

export default GoalStatusTag;
