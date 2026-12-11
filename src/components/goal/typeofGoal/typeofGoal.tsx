import { Flex } from "antd";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import TypeofGoalUpdate from "./typeofGoalUpdate/typeofGoalUpdate";
import { GoalType } from "../../../types/Goal/GoalType";
import { TypeofGoal } from "../../../types/Goal/TypeofGoal";
import { useI18n } from "../../../i18n/LanguageContext";

interface TypeOfGoalProps {
    idGoal?: number | undefined;
    maxItem?: number;
    typeofGoalData: TypeofGoal[];
    allTypeofGoalData: TypeofGoal[];
    goal: GoalType;
    loadGoal: () => void;
    loadTypeofGoal: () => void;
}

// Colored tag for a label, readable in light and dark mode
export const labelTagClass = `px-2 py-0.5 text-sm rounded border
    [color:var(--primary)]
    [border-color:color-mix(in_oklch,var(--primary)_40%,var(--tag-mix-base))]
    [background-color:color-mix(in_oklch,var(--primary)_14%,var(--tag-mix-base))]`;

// Labels of a goal (2 lines max, "+n" for the rest). Click to manage the labels.
const TypeOfGoal = ({ typeofGoalData, goal, loadGoal, allTypeofGoalData, loadTypeofGoal }: TypeOfGoalProps) => {
    const { t } = useI18n();
    const [isModalTypeofGoalUpdateOpen, setIsModalTypeofGoalUpdateOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const [visibleCount, setVisibleCount] = useState(typeofGoalData.length);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const tags = container.querySelectorAll(".type-tag");
        let count = 0;
        for (let i = 0; i < tags.length; i++) {
            const tag = tags[i] as HTMLElement;
            // the tag is visible when it ends inside the container
            if (tag.offsetTop + tag.offsetHeight <= container.offsetHeight) {
                count++;
            } else {
                break;
            }
        }
        setVisibleCount(count);
    }, [typeofGoalData]);

    return (
        <Flex gap="4px 0" wrap align="center" ref={containerRef}
            style={{ height: "56px", maxHeight: "56px", overflow: "hidden", position: "relative" }}>
            {typeofGoalData.length > 0 ? (
                typeofGoalData.map(type => (
                    <div
                        onClick={() => setIsModalTypeofGoalUpdateOpen(true)}
                        key={type.idTypeGoal}
                        className={`type-tag cursor-pointer mr-1 ${labelTagClass}`}
                        style={{ '--primary': type?.theme || '#1677ff', fontWeight: 500 } as React.CSSProperties}
                    >
                        {type?.nameType}
                    </div>
                ))
            ) : (
                <div
                    className={`cursor-pointer ${labelTagClass} border-dashed`}
                    style={{ '--primary': '#8c8c8c' } as React.CSSProperties}
                    onClick={() => setIsModalTypeofGoalUpdateOpen(true)}
                >
                    + {t('label.add')}
                </div>
            )}

            {(typeofGoalData.length > visibleCount) && (
                <div className="absolute bottom-0 right-0 z-10 flex items-center h-6 px-1.5 cursor-pointer bg-amber-200 rounded-3xl"
                    onClick={() => setIsModalTypeofGoalUpdateOpen(true)}>
                    <span className="text-xs font-medium text-gray-600">{typeofGoalData.length - visibleCount}</span>
                    <Plus color="#595959" size="13px" />
                </div>
            )}

            <TypeofGoalUpdate
                isModalTypeofGoalUpdateOpen={isModalTypeofGoalUpdateOpen}
                setIsModalTypeofGoalUpdateOpen={setIsModalTypeofGoalUpdateOpen}
                typeofGoalData={typeofGoalData}
                goal={goal}
                loadGoal={loadGoal}
                allTypeofGoalData={allTypeofGoalData}
                loadTypeofGoal={loadTypeofGoal}
            />
        </Flex>
    );
}

export default TypeOfGoal;
