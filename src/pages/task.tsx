import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, notification, Progress, Result, Skeleton, Tooltip } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import {
    closestCenter, closestCorners, CollisionDetection, DndContext, DragEndEvent, DragOverEvent, DragOverlay,
    DragStartEvent, KeyboardSensor, PointerSensor, useSensor, useSensors
} from "@dnd-kit/core";
import { arrayMove, horizontalListSortingStrategy, SortableContext } from "@dnd-kit/sortable";
import { ArrowLeft, CalendarDays, Palette, Pencil } from "lucide-react";
import {
    getAllColumnAPI, getAllTypeofGoal, getGoalByIdAPI, getTaskByIdGoal, reorderColumnsAPI, updateTaskColumn, updateTaskOrders
} from "../services/api.me.service";
import { TaskType } from "../types/TaskType";
import { ColumnTableType } from "../types/ColumnType";
import { GoalType } from "../types/Goal/GoalType";
import { TypeofGoal } from "../types/Goal/TypeofGoal";
import TableColumn, { columnDragId, ColumnDragPreview } from "../components/table_column/table.column";
import { TaskCardPreview } from "../components/task/task.component";
import AddColumnTitle from "../components/add/addList";
import TaskUpdate from "../components/task/taskUpdate/taskUpdate";
import GoalStatusTag from "../components/goal/GoalStatusTag";
import GoalAppearanceModal from "../components/goal/goalAppearance/GoalAppearanceModal";
import GoalUpdate from "../components/goal/goalUpdate/goalUpdate";
import { getDaysLeft, getGoalStatus, STATUS_COLORS } from "../utils/goalStatus";
import { surfaceAppearance } from "../utils/appearance";
import { useI18n } from "../i18n/LanguageContext";
import "./board.scss";

// Task board of one goal: lists (columns) with draggable tasks
const TaskPage = () => {
    const { t } = useI18n();
    const navigate = useNavigate();
    const { idGoal } = useParams();

    const [goal, setGoal] = useState<GoalType | null>(null);
    const [labels, setLabels] = useState<TypeofGoal[]>([]);
    const [taskData, setTaskData] = useState<TaskType[]>([]);
    const [columnData, setColumnData] = useState<ColumnTableType[]>([]);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [customizing, setCustomizing] = useState(false);
    const [editingGoal, setEditingGoal] = useState(false);

    const loadGoal = useCallback(async () => {
        const res = await getGoalByIdAPI(idGoal);
        if (res.data) setGoal(res.data);
        else setNotFound(true);
    }, [idGoal]);

    const loadTask = useCallback(async () => {
        const res = await getTaskByIdGoal(idGoal);
        if (Array.isArray(res.data)) setTaskData(res.data);
    }, [idGoal]);

    const loadColumn = useCallback(async () => {
        const res = await getAllColumnAPI(idGoal);
        if (Array.isArray(res.data)) setColumnData(res.data);
    }, [idGoal]);

    const loadLabels = useCallback(async () => {
        const res = await getAllTypeofGoal();
        if (Array.isArray(res.data)) setLabels(res.data);
    }, []);

    // tasks changed: progress and status of the goal may have changed too
    const refreshAfterTaskChange = useCallback(() => {
        loadTask();
        loadGoal();
    }, [loadTask, loadGoal]);

    useEffect(() => {
        setLoading(true);
        Promise.all([loadGoal(), loadTask(), loadColumn(), loadLabels()]).finally(() => setLoading(false));
    }, [loadGoal, loadTask, loadColumn, loadLabels]);

    // Start dragging after a 6px move, so clicks on a task still work
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
        useSensor(KeyboardSensor),
    );

    const isColumnDrag = (data: { current?: Record<string, unknown> }) => data.current?.type === 'column';

    // A dragged list only looks at other lists; a dragged task looks at tasks and lists
    const collisionDetection: CollisionDetection = (args) => {
        if (isColumnDrag(args.active.data)) {
            return closestCenter({
                ...args,
                droppableContainers: args.droppableContainers.filter(container => isColumnDrag(container.data)),
            });
        }
        return closestCorners(args);
    };

    // What is being dragged: its copy floats above the page (DragOverlay), so it is never clipped
    // by the board and never makes the board scroll; the original stays in place as a placeholder.
    const [activeDrag, setActiveDrag] = useState<{ type: 'column' | 'task'; id: string | number } | null>(null);

    const handleDragStart = ({ active }: DragStartEvent) => {
        setActiveDrag({ type: isColumnDrag(active.data) ? 'column' : 'task', id: active.id });
    };

    const draggedColumn = activeDrag?.type === 'column'
        ? columnData.find(column => columnDragId(column.idColumn) === activeDrag.id)
        : undefined;
    const draggedTask = activeDrag?.type === 'task'
        ? taskData.find(task => task.idTask === activeDrag.id)
        : undefined;

    // Remember the dragged task and its target list while dragging
    const dragInfoRef = useRef<{ task?: TaskType; targetColumnId?: number } | null>(null);

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over || isColumnDrag(active.data)) return;

        setTaskData((tasks) => {
            const activeIndex = tasks.findIndex((task) => task.idTask === active.id);
            const overIndex = tasks.findIndex((task) => task.idTask === over.id);
            const activeTask = tasks[activeIndex];
            if (!activeTask) return tasks;

            // over.id is either a list ("column-<id>") or another task
            const targetColumnId = typeof over.id === 'string' && over.id.startsWith('column-')
                ? Number(over.id.split('-')[1])
                : tasks[overIndex]?.idColumn;

            dragInfoRef.current = { task: activeTask, targetColumnId };

            if (targetColumnId && targetColumnId !== activeTask.idColumn) {
                return tasks.map((task) =>
                    task.idTask === activeTask.idTask ? { ...task, idColumn: targetColumnId } : task,
                );
            }

            if (overIndex !== -1 && tasks[activeIndex].idColumn === tasks[overIndex].idColumn) {
                return arrayMove(tasks, activeIndex, overIndex);
            }
            return tasks;
        });
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        setActiveDrag(null);
        const { active, over } = event;
        if (isColumnDrag(active.data)) {
            const from = columnData.findIndex(c => columnDragId(c.idColumn) === active.id);
            const to = columnData.findIndex(c => columnDragId(c.idColumn) === over?.id);
            if (from !== -1 && to !== -1 && from !== to) saveColumnOrder(arrayMove(columnData, from, to));
            return;
        }

        const { task, targetColumnId } = dragInfoRef.current || {};
        dragInfoRef.current = null;
        if (!task || targetColumnId === undefined || !goal) return;

        await updateTaskColumn(goal.idGoal, task.idTask, targetColumnId);

        // Save the new order of the tasks in the target list
        const tasksInTargetColumn = taskData
            .filter((item) => item.idTask === task.idTask || item.idColumn === targetColumnId)
            .map((item, index) => ({ idTask: item.idTask, priority: index }));
        await updateTaskOrders(goal.idGoal, tasksInTargetColumn);
    };

    // Show the new order of the lists right away, then save it (reload the real order if saving fails)
    const saveColumnOrder = async (reordered: ColumnTableType[]) => {
        if (!goal) return;
        setColumnData(reordered);
        const res = await reorderColumnsAPI(goal.idGoal, reordered.map(c => c.idColumn));
        if (!res.data) {
            notification.error({ message: t('common.error'), description: res.message });
            loadColumn();
        }
    };

    // Move a list one step left (-1) or right (+1), from its ⋯ menu
    const moveColumn = (idColumn: number, direction: -1 | 1) => {
        const index = columnData.findIndex(c => c.idColumn === idColumn);
        const target = index + direction;
        if (index === -1 || target < 0 || target >= columnData.length) return;
        saveColumnOrder(arrayMove(columnData, index, target));
    };

    const [isModalUpdateTaskOpen, setIsModalUpdateTaskOpen] = useState(false);
    const [taskSelected, setTaskSelected] = useState<TaskType | null>(null);
    const handleClickTask = (task: TaskType) => {
        setTaskSelected(task);
        setIsModalUpdateTaskOpen(true);
    };

    if (notFound) {
        return (
            <Result
                status="404"
                title={t('board.notFound')}
                extra={<Button type="primary" onClick={() => navigate('/goal')}>{t('board.backToGoals')}</Button>}
            />
        );
    }

    if (loading || !goal) {
        return <Skeleton active paragraph={{ rows: 8 }} />;
    }

    const status = getGoalStatus(goal);
    const daysLeft = getDaysLeft(goal.endDate);
    const look = surfaceAppearance(goal.boardColor, goal.boardBackground);

    return (
        <div className="board-page">
            <div className="board-header panel">
                <div className="board-header__info">
                    <div className="flex items-center min-w-0 gap-2">
                        <Tooltip title={t('board.backToGoals')}>
                            <Button type="text" icon={<ArrowLeft size={18} />} onClick={() => navigate('/goal')} />
                        </Tooltip>
                        <h1 className="truncate page-title">{goal.title}</h1>
                        <GoalStatusTag status={status} />
                    </div>
                    <div className="board-header__meta">
                        <span className="inline-flex items-center gap-1.5">
                            <CalendarDays size={14} />
                            {dayjs(goal.startDate).format('DD/MM/YYYY')} – {dayjs(goal.endDate).format('DD/MM/YYYY')}
                            {status !== 'done' && status !== 'overdue' && (
                                <span className="text-[var(--text-muted)]">
                                    · {daysLeft === 0 ? t('goal.dueToday') : t('goal.daysLeft', { count: daysLeft })}
                                </span>
                            )}
                        </span>
                        <span className="board-header__progress">
                            <Progress percent={goal.progress} size="small" strokeColor={STATUS_COLORS[status]} showInfo={false} />
                            <strong>{goal.progress}%</strong>
                            <span className="text-[var(--text-muted)]">
                                {t('board.tasksDone', { done: taskData.filter(task => task.isDone).length, total: taskData.length })}
                            </span>
                        </span>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button icon={<Pencil size={15} />} onClick={() => setEditingGoal(true)}>{t('board.editGoal')}</Button>
                    <Button icon={<Palette size={15} />} onClick={() => setCustomizing(true)}>{t('board.background')}</Button>
                </div>
            </div>

            <div className={`board-canvas ${look.hasCustomBackground ? 'board-canvas--custom' : ''}`} style={look.style}>
                <DndContext
                    sensors={sensors}
                    collisionDetection={collisionDetection}
                    // a list moves sideways only: never scroll the page up or down while dragging one
                    autoScroll={activeDrag?.type === 'column' ? { threshold: { x: 0.15, y: 0 } } : true}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onDragCancel={() => { setActiveDrag(null); dragInfoRef.current = null; loadTask(); }}
                    onDragOver={handleDragOver}
                >
                    <div className="board-columns">
                        <SortableContext
                            id="board-columns"
                            items={columnData.map(column => columnDragId(column.idColumn))}
                            strategy={horizontalListSortingStrategy}
                        >
                            {columnData.map((column, index) => (
                                <TableColumn
                                    key={column.idColumn}
                                    column={column}
                                    tasks={taskData.filter(task => task.idColumn === column.idColumn)}
                                    loadTask={refreshAfterTaskChange}
                                    loadColumn={loadColumn}
                                    handleClickTask={handleClickTask}
                                    canMoveLeft={index > 0}
                                    canMoveRight={index < columnData.length - 1}
                                    onMove={(direction) => moveColumn(column.idColumn, direction)}
                                />
                            ))}
                        </SortableContext>
                        <AddColumnTitle loadColumn={loadColumn} isFirst={columnData.length === 0} />
                    </div>
                    {createPortal(
                        <DragOverlay>
                            {draggedColumn && (
                                <ColumnDragPreview
                                    column={draggedColumn}
                                    tasks={taskData.filter(task => task.idColumn === draggedColumn.idColumn)}
                                />
                            )}
                            {draggedTask && (
                                <div className="task-card--overlay"><TaskCardPreview taskData={draggedTask} /></div>
                            )}
                        </DragOverlay>,
                        document.body,
                    )}
                </DndContext>
            </div>

            <TaskUpdate
                isModalTaskUpdateOpen={isModalUpdateTaskOpen}
                setIsModalTaskUpdateOpen={setIsModalUpdateTaskOpen}
                task={taskSelected}
                loadTask={refreshAfterTaskChange}
            />

            <GoalAppearanceModal
                open={customizing}
                goal={goal}
                initialTab="board"
                onClose={() => setCustomizing(false)}
                onSaved={loadGoal}
            />

            {editingGoal && (
                <GoalUpdate
                    isModalOpen={editingGoal}
                    setIsModalOpen={setEditingGoal}
                    goal={goal}
                    loadGoal={loadGoal}
                    typeofGoalData={goal.goalTypes?.map(gt => gt.typeofGoal) ?? []}
                    allTypeofGoalData={labels}
                    loadTypeofGoal={loadLabels}
                />
            )}
        </div>
    );
}

export default TaskPage;
