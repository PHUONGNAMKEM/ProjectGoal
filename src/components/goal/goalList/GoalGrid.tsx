import { Col, Row } from "antd";
import { useState } from "react";
import Goal from "../goalComponent/goalComponent";
import GoalUpdate from "../goalUpdate/goalUpdate";
import GoalAppearanceModal from "../goalAppearance/GoalAppearanceModal";
import { GoalType } from "../../../types/Goal/GoalType";
import { TypeofGoal } from "../../../types/Goal/TypeofGoal";

interface GoalGridProps {
    goals: GoalType[];
    allGoals: GoalType[]; // fresh data for the open modals
    labels: TypeofGoal[];
    loadGoals: () => void;
    loadLabels: () => void;
}

// Grid of goal cards + the Edit and Customize modals they open
const GoalGrid = ({ goals, allGoals, labels, loadGoals, loadLabels }: GoalGridProps) => {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [customizingId, setCustomizingId] = useState<number | null>(null);

    const editingGoal = allGoals.find(g => g.idGoal === editingId) ?? null;
    const customizingGoal = allGoals.find(g => g.idGoal === customizingId) ?? null;

    return (
        <>
            <Row gutter={[16, 16]}>
                {goals.map((goal) => (
                    <Col xs={24} sm={12} lg={8} xxl={6} key={goal.idGoal}>
                        <Goal
                            goalData={goal}
                            loadGoal={loadGoals}
                            typeofGoalData={goal.goalTypes.map(goalType => goalType.typeofGoal)}
                            allTypeofGoalData={labels}
                            loadTypeofGoal={loadLabels}
                            onEdit={(g) => setEditingId(g.idGoal)}
                            onCustomize={(g) => setCustomizingId(g.idGoal)}
                        />
                    </Col>
                ))}
            </Row>

            {editingGoal && (
                <GoalUpdate
                    isModalOpen={!!editingGoal}
                    setIsModalOpen={(open) => !open && setEditingId(null)}
                    goal={editingGoal}
                    loadGoal={loadGoals}
                    typeofGoalData={editingGoal.goalTypes.map(gt => gt.typeofGoal)}
                    allTypeofGoalData={labels}
                    loadTypeofGoal={loadLabels}
                    onCustomize={(g) => setCustomizingId(g.idGoal)}
                />
            )}

            <GoalAppearanceModal
                open={!!customizingGoal}
                goal={customizingGoal}
                onClose={() => setCustomizingId(null)}
                onSaved={loadGoals}
            />
        </>
    );
};

export default GoalGrid;
