import { GoalTypeBetween } from "./GoalTypeBetween";

export interface GoalType {
    idGoal: number;
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    status: string;
    progress: number;
    isPublic: boolean;
    background: string | null;      // card image file name
    isBookmarked: boolean;          // shown in "Saved"
    cardColor: string | null;       // card background color
    boardBackground: string | null; // task board image file name
    boardColor: string | null;      // task board background color
    createdAt: string;
    updatedAt: string;
    idUser: number;
    goalTypes: GoalTypeBetween[];
}
