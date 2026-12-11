export interface TaskType {
    idTask: number;
    title: string;
    isDone: boolean;
    description?: string;
    startDate: string;
    dueDate: string;
    priority?: number;
    createdAt: string;
    updatedAt: string;
    idGoal: number;
    idColumn: number;
}

// Task returned by GET /api/task (all tasks of the user)
export interface TaskWithGoal extends TaskType {
    goal: { idGoal: number; title: string };
    column: { idColumn: number; title: string } | null;
}
