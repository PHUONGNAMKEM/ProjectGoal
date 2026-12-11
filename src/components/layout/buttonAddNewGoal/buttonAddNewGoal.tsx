import { useState } from "react";
import GoalAdd, { GoalAddButtonLabel } from "../../goal/goalAdd/goalAdd";

interface ButtonAddNewGoalProps {
    loadGoal: () => void;
}

const ButtonAddNewGoal = ({ loadGoal }: ButtonAddNewGoalProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <GoalAddButtonLabel onClick={() => setIsModalOpen(true)} />
            <GoalAdd
                isModalOpen={isModalOpen}
                setIsModalOpen={setIsModalOpen}
                loadGoal={loadGoal}
            />
        </>
    );
}

export default ButtonAddNewGoal;
