import { Button } from "antd";
import { CircleFadingPlus } from "lucide-react";
import { useState } from "react";
import TypeofGoalAdd from "./typeofGoalAdd";
import { GoalType } from "../../../../types/Goal/GoalType";
import { useI18n } from "../../../../i18n/LanguageContext";
import './buttonAddNewTypeofGoal.scss'

interface ButtonAddNewTypeofGoalProps {
    idGoal: number | undefined;
    goalData: GoalType;
    loadGoal: () => void;
    loadTypeofGoal: () => void;
}

const ButtonAddNewTypeofGoal = ({ idGoal, loadGoal, loadTypeofGoal }: ButtonAddNewTypeofGoalProps) => {
    const { t } = useI18n();
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <Button
                type="dashed"
                icon={<CircleFadingPlus size={16} />}
                onClick={() => setIsModalOpen(true)}
                className="mt-2"
            >
                {t('label.create')}
            </Button>

            <TypeofGoalAdd
                idGoal={idGoal}
                isModalOpen={isModalOpen}
                setIsModalOpen={setIsModalOpen}
                loadGoal={loadGoal}
                loadTypeofGoal={loadTypeofGoal}
            />
        </>
    );
}

export default ButtonAddNewTypeofGoal;
