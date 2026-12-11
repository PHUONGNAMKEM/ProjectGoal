import { useCallback, useEffect, useState } from "react";
import { fetchGoalAPI, getAllTypeofGoal } from "../services/api.me.service";
import { GoalType } from "../types/Goal/GoalType";
import { TypeofGoal } from "../types/Goal/TypeofGoal";

// Goals of the logged-in user + all labels, shared by the goal pages
export const useGoals = () => {
    const [goals, setGoals] = useState<GoalType[]>([]);
    const [labels, setLabels] = useState<TypeofGoal[]>([]);
    const [loading, setLoading] = useState(true);

    const loadGoals = useCallback(async () => {
        const res = await fetchGoalAPI();
        if (Array.isArray(res.data)) {
            setGoals(res.data);
        }
        setLoading(false);
    }, []);

    const loadLabels = useCallback(async () => {
        const res = await getAllTypeofGoal();
        if (Array.isArray(res.data)) {
            setLabels(res.data);
        }
    }, []);

    useEffect(() => {
        loadGoals();
        loadLabels();
    }, [loadGoals, loadLabels]);

    return { goals, labels, loading, loadGoals, loadLabels };
};
