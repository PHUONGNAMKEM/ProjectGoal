import { GoalType } from "../types/Goal/GoalType";
import { User } from "../types/UserType";
import axios from "./axios.customize";
import { Dayjs } from "dayjs";

/**
 * Every call resolves (it does not throw on HTTP errors):
 * - success: { data, message, ... } -> use res.data
 * - error:   { message, ... }       -> res.data is empty, show res.message
 */
export interface ApiResult<T = unknown> {
    data?: T;
    message?: string;
    success?: boolean;
    statusCode?: number;
    error?: string;
}
const asResult = <T,>(request: Promise<unknown>) => request as Promise<ApiResult<T>>;

// Users (old admin screens)
const createUserAPI = (username: string, email: string, password: string) => {
    return axios.post("/api/user", { fullName: username, email, password })
}

const updateUserAPI = (_id: string, fullName: string, phone: string) => {
    return axios.put("/api/user", { _id, fullName, phone })
}

const deleteUserAPI = (_id: string) => {
    return axios.delete(`/api/user/${_id}`)
}

const fetchUserAPI = (current: string, pageSize: string) => {
    return axios.get(`/api/user?current=${current}&pageSize=${pageSize}`)
}

// Authentication & account
const registerUserAPI = (username: string, email: string, password: string) => {
    return asResult(axios.post("/api/user/register", { username, email, password }));
}

const loginAPI = (username: string, password: string) => {
    return asResult<{ access_token: string; user: User }>(axios.post("/api/login", { username, password }));
}

const getAccountAPI = () => {
    return asResult<{ user: User }>(axios.get("/api/account"));
}

const logoutAPI = () => {
    return asResult(axios.post("/api/logout"));
}

const updateAccountAPI = (username: string, email: string) => {
    return asResult<{ user: User }>(axios.put("/api/account", { username, email }));
}

const changePasswordAPI = (currentPassword: string, newPassword: string) => {
    return asResult<{ changed: boolean }>(axios.put("/api/account/password", { currentPassword, newPassword }));
}

const updateAvatarAPI = (file: File) => {
    const form = new FormData();
    form.append("avatar", file);
    return asResult<{ user: User }>(axios.put("/api/account/avatar", form, {
        headers: { "Content-Type": "multipart/form-data" }
    }));
}

const removeAvatarAPI = () => {
    return asResult<{ user: User }>(axios.delete("/api/account/avatar"));
}

// Goal
const fetchGoalAPI = () => {
    return asResult<GoalType[]>(axios.get("/api/goal"));
}

const getGoalByIdAPI = (idGoal: string | number | undefined) => {
    return asResult<GoalType>(axios.get(`/api/goal/${idGoal}`));
}

const deleteGoalAPI = (id: number) => {
    return asResult<GoalType>(axios.delete(`/api/goal/${id}`));
}

const createGoalAPI = (title: string, description: string, startDate: string, endDate: string, isPublic: boolean, fileNameBackground: File | null) => {
    const bodyFormData = new FormData();
    bodyFormData.append("title", title);
    bodyFormData.append("description", description);
    bodyFormData.append("startDate", startDate);
    bodyFormData.append("endDate", endDate);
    bodyFormData.append("isPublic", String(isPublic));
    if (fileNameBackground) {
        bodyFormData.append("background", fileNameBackground);
    }

    return asResult<GoalType>(axios.post("/api/goal/upload", bodyFormData, {
        headers: { "Content-Type": "multipart/form-data" }
    }));
}

// The card image is kept when no new file is sent
const updateGoalAPI = (id: number, title: string, description: string, endDate: string, isPublic: boolean | null) => {
    const bodyFormData = new FormData();
    bodyFormData.append("title", title);
    bodyFormData.append("description", description);
    bodyFormData.append("endDate", endDate);
    bodyFormData.append("isPublic", String(!!isPublic));

    return asResult<GoalType>(axios.put(`/api/goal/${id}`, bodyFormData, {
        headers: { "Content-Type": "multipart/form-data" }
    }));
}

const setGoalBookmarkAPI = (idGoal: number, isBookmarked: boolean) => {
    return asResult<GoalType>(axios.put(`/api/goal/${idGoal}/bookmark`, { isBookmarked }));
}

export interface GoalAppearancePayload {
    cardColor?: string | null;   // null = remove
    boardColor?: string | null;  // null = remove
    cardImage?: File | null;
    boardImage?: File | null;
    removeCardImage?: boolean;
    removeBoardImage?: boolean;
}

const updateGoalAppearanceAPI = (idGoal: number, payload: GoalAppearancePayload) => {
    const form = new FormData();
    if (payload.cardColor !== undefined) form.append("cardColor", payload.cardColor ?? "");
    if (payload.boardColor !== undefined) form.append("boardColor", payload.boardColor ?? "");
    if (payload.cardImage) form.append("cardImage", payload.cardImage);
    if (payload.boardImage) form.append("boardImage", payload.boardImage);
    if (payload.removeCardImage) form.append("removeCardImage", "true");
    if (payload.removeBoardImage) form.append("removeBoardImage", "true");

    return asResult<GoalType>(axios.put(`/api/goal/${idGoal}/appearance`, form, {
        headers: { "Content-Type": "multipart/form-data" }
    }));
}

// null = back to the default card look
const applyCardColorToAllAPI = (cardColor: string | null) => {
    return asResult<{ updated: number }>(axios.put(`/api/goal/appearance/all`, { cardColor: cardColor ?? "" }));
}

export interface TemplateGoalPayload {
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    cardColor?: string | null;
    label?: { name: string; color: string } | null;
    columns: { title: string; tasks: { title: string; dueInDays: number }[] }[];
}

const createGoalFromTemplateAPI = (payload: TemplateGoalPayload) => {
    return asResult<GoalType>(axios.post(`/api/goal/template`, payload));
}

// Type of goal (labels)
const getAllTypeofGoal = () => {
    return asResult(axios.get(`/api/type-of-goal`));
}

const getTypeofGoalByIdAPI = (idGoal: number) => {
    return asResult(axios.get(`/api/type-of-goal/${idGoal}`));
}

const addTypeofGoalToGoalTypeAPI = (idTypeGoal: number, idGoal: number) => {
    return asResult(axios.post(`/api/goal/update/type-of-goal`, { idTypeGoal, idGoal }));
}

const createTypeofGoalAPI = (nameType: string, theme: string, idGoal: number | undefined) => {
    return asResult(axios.post(`/api/type-of-goal/${idGoal}`, { nameType, theme }));
}

const updateTypeofGoalAPI = (nameType: string | undefined, theme: string | undefined, idTypeGoal: number) => {
    return asResult(axios.put(`/api/type-of-goal/${idTypeGoal}`, { nameType, theme }));
}

const deleteTypeofGoalAPI = (idTypeGoal: number, idGoal: number) => {
    return asResult(axios.delete(`/api/type-of-goal/`, { data: { idGoal, idTypeGoal } }));
}

const deleteAllTypeofGoalAPI = (idTypeGoal: number) => {
    return asResult(axios.delete(`/api/type-of-goal/${idTypeGoal}`));
}

// Tasks
const getTaskByIdGoal = (idGoal: string | number | undefined) => {
    return asResult(axios.get(`/api/goal/${idGoal}/task`));
}

const getAllTasksOfUserAPI = () => {
    return asResult(axios.get(`/api/task`));
}

const changeStatusTask = (idGoal: string | number | undefined, idTask: number, isDone: boolean) => {
    return asResult(axios.put(`/api/goal/${idGoal}/task/${idTask}/status`, { isDone }));
}

const createTaskAPI = (title: string, dueDate: Dayjs, idGoal: string | number | undefined, idColumn: number) => {
    return asResult(axios.post(`/api/goal/${idGoal}/task`, { title, dueDate: dueDate.format('YYYY-MM-DD'), idColumn }));
}

const updateTaskColumn = (idGoal: number, idTask: number, newColumnId: number) => {
    return asResult(axios.put(`/api/goal/${idGoal}/task/${idTask}/move`, { newColumnId }));
}

interface TaskTarget { idTask: number; priority: number; }
const updateTaskOrders = (idGoal: number, tasks: TaskTarget[]) => {
    return asResult(axios.put(`/api/goal/${idGoal}/task/reorder`, { tasks }));
}

const updateTitleTaskAPI = (idGoal: number | undefined, idTask: number | undefined, title: string, startDate: Dayjs | null, dueDate: Dayjs | null) => {
    return asResult(axios.put(`/api/goal/${idGoal}/task/${idTask}`, {
        title,
        startDate: startDate?.format('YYYY-MM-DD'),
        dueDate: dueDate?.format('YYYY-MM-DD'),
    }));
}

const deleteTaskAPI = (idGoal: number | undefined, idTask: number | undefined) => {
    return asResult(axios.delete(`/api/goal/${idGoal}/task/${idTask}`));
}

// Columns (lists of a goal board)
const getAllColumnAPI = (idGoal: string | number | undefined) => {
    return asResult(axios.get(`/api/goal/${idGoal}/column`));
}

const createColumnAPI = (idGoal: string | number | undefined, title: string) => {
    return asResult(axios.post(`/api/goal/${idGoal}/column`, { title }));
}

const deleteColumnAPI = (idGoal: number, idColumn: number) => {
    return asResult(axios.delete(`/api/goal/${idGoal}/column/${idColumn}`));
}

const updateTitleColumnAPI = (idGoal: number | undefined, idColumn: number | undefined, title: string) => {
    return asResult(axios.put(`/api/goal/${idGoal}/column/${idColumn}`, { title }));
}

const reorderColumnsAPI = (idGoal: number, columnIds: number[]) => {
    return asResult(axios.put(`/api/goal/${idGoal}/column/reorder`, { columnIds }));
}

export {
    createUserAPI, updateUserAPI, fetchUserAPI, deleteUserAPI,
    registerUserAPI, loginAPI, getAccountAPI, logoutAPI, updateAccountAPI, changePasswordAPI,
    updateAvatarAPI, removeAvatarAPI,
    fetchGoalAPI, deleteGoalAPI, createGoalAPI, updateGoalAPI, getGoalByIdAPI,
    setGoalBookmarkAPI, updateGoalAppearanceAPI, applyCardColorToAllAPI, createGoalFromTemplateAPI,
    getTypeofGoalByIdAPI, getAllTypeofGoal, createTypeofGoalAPI, updateTypeofGoalAPI,
    deleteTypeofGoalAPI, deleteAllTypeofGoalAPI, addTypeofGoalToGoalTypeAPI,
    getTaskByIdGoal, getAllTasksOfUserAPI, changeStatusTask, createTaskAPI, updateTaskColumn,
    updateTaskOrders, updateTitleTaskAPI, deleteTaskAPI,
    getAllColumnAPI, createColumnAPI, deleteColumnAPI, updateTitleColumnAPI, reorderColumnsAPI,
}
