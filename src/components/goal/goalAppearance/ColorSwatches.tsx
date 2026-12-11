import { ColorPicker, Tooltip } from "antd";
import { Check } from "lucide-react";
import { isDarkColor, PRESET_COLORS } from "../../../utils/appearance";
import { useI18n } from "../../../i18n/LanguageContext";

interface ColorSwatchesProps {
    value: string;
    onChange: (color: string) => void;
}

// Preset colors + a picker for any other color
const ColorSwatches = ({ value, onChange }: ColorSwatchesProps) => {
    const { t } = useI18n();
    const selected = value?.toLowerCase();

    return (
        <div className="flex flex-wrap items-center gap-2">
            {PRESET_COLORS.map(color => (
                <button
                    key={color}
                    type="button"
                    onClick={() => onChange(color)}
                    aria-label={color}
                    className="grid w-7 h-7 border rounded-md cursor-pointer place-items-center border-[var(--border-strong)] transition-transform hover:scale-110"
                    style={{ backgroundColor: color }}
                >
                    {selected === color.toLowerCase() && (
                        <Check size={15} color={isDarkColor(color) ? '#fff' : '#1f2937'} />
                    )}
                </button>
            ))}
            <Tooltip title={t('appearance.customColor')}>
                <ColorPicker
                    value={value}
                    disabledAlpha
                    onChangeComplete={(color) => onChange(color.toHexString())}
                    size="small"
                />
            </Tooltip>
        </div>
    );
};

export default ColorSwatches;
