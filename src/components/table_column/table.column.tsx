import { Dropdown, MenuProps, message, Modal, notification } from "antd";
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronLeft, ChevronRight, Ellipsis, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { TaskType } from "../../types/TaskType";
import { ColumnTableType } from "../../types/ColumnType";
import Task, { TaskCardPreview } from "../task/task.component";
import { deleteColumnAPI } from "../../services/api.me.service";
import AddNewTask from "../add/addTask";
import TableColumnUpdate from "./tableColumnUpdate/tableColumnUpdate";
import { useI18n } from "../../i18n/LanguageContext";

interface TableColumnProps {
    column: ColumnTableType;
    tasks: TaskType[];
    loadTask: () => void;
    loadColumn: () => void;
    handleClickTask: (task: TaskType) => void;
    canMoveLeft: boolean;
    canMoveRight: boolean;
    onMove: (direction: -1 | 1) => void;
}

// Drag id of a list. Tasks dropped on an empty part of the list also land on this id.
export const columnDragId = (idColumn: number) => `column-${idColumn}`;

// One list of the board: its tasks, a menu (edit, move, delete) and the "add task" form.
// Drag the whole header row (not the ⋯ button) to move the list.
const TableColumn = ({ column, tasks, loadTask, loadColumn, handleClickTask, canMoveLeft, canMoveRight, onMove }: TableColumnProps) => {
    const { t } = useI18n();
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
        id: columnDragId(column.idColumn),
        data: { type: 'column' },
    });
    const [isUpdateOpen, setIsUpdateOpen] = useState(false);

    const confirmDelete = () => {
        Modal.confirm({
            title: t('list.deleteTitle'),
            content: tasks.length > 0
                ? t('list.deleteConfirmWithTasks', { title: column.title, count: tasks.length })
                : t('list.deleteConfirm', { title: column.title }),
            okText: t('common.delete'),
            okButtonProps: { danger: true },
            cancelText: t('common.cancel'),
            onOk: async () => {
                // The server deletes the list and its tasks together
                const res = await deleteColumnAPI(column.idGoal, column.idColumn);
                if (res.data) {
                    message.success(t('list.deleted'));
                    loadColumn();
                    loadTask();
                } else {
                    notification.error({ message: t('common.error'), description: res.message });
                }
            },
        });
    };

    const items: MenuProps['items'] = [
        { key: 'edit', icon: <Pencil size={14} />, label: t('list.rename') },
        { key: 'left', icon: <ChevronLeft size={14} />, label: t('list.moveLeft'), disabled: !canMoveLeft },
        { key: 'right', icon: <ChevronRight size={14} />, label: t('list.moveRight'), disabled: !canMoveRight },
        { type: 'divider' },
        { key: 'delete', icon: <Trash2 size={14} />, label: t('common.delete'), danger: true },
    ];

    const onMenuClick: MenuProps['onClick'] = ({ key }) => {
        if (key === 'edit') setIsUpdateOpen(true);
        if (key === 'left') onMove(-1);
        if (key === 'right') onMove(1);
        if (key === 'delete') confirmDelete();
    };

    return (
        <div
            ref={setNodeRef}
            className={`board-column ${isDragging ? 'board-column--dragging' : ''}`}
            style={{ transform: CSS.Translate.toString(transform), transition }}
        >
            <div
                ref={setActivatorNodeRef}
                className="board-column__header"
                {...attributes}
                {...listeners}
                aria-label={t('list.dragHint', { title: column.title })}
            >
                <h3 className="board-column__title">
                    {column.title}
                    <span className="board-column__count">{tasks.length}</span>
                </h3>
                {/* stop the press here so the menu button never starts a drag */}
                <span onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                    <Dropdown menu={{ items, onClick: onMenuClick }} trigger={['click']} placement="bottomRight">
                        <button type="button" className="icon-btn" aria-label={t('common.more')}>
                            <Ellipsis size={18} />
                        </button>
                    </Dropdown>
                </span>
            </div>

            <div className="board-column__tasks">
                <SortableContext
                    id={`column-${column.idColumn}`}
                    items={tasks.map(task => task.idTask)}
                    strategy={verticalListSortingStrategy}
                >
                    {tasks.map((task) => (
                        <Task key={task.idTask} taskData={task} loadTask={loadTask} onClick={() => handleClickTask(task)} />
                    ))}
                </SortableContext>
                {tasks.length === 0 && <div className="board-column__empty">{t('list.empty')}</div>}
            </div>

            <AddNewTask column={column} loadTask={loadTask} />

            <TableColumnUpdate
                isModalOpen={isUpdateOpen}
                setIsModalOpen={setIsUpdateOpen}
                column={column}
                loadColumn={loadColumn}
            />
        </div>
    )
}

// Static copy of a list that follows the pointer while dragging it
export const ColumnDragPreview = ({ column, tasks }: { column: ColumnTableType; tasks: TaskType[] }) => (
    <div className="board-column board-column--overlay">
        <div className="board-column__header">
            <h3 className="board-column__title">
                {column.title}
                <span className="board-column__count">{tasks.length}</span>
            </h3>
            <span className="icon-btn"><Ellipsis size={18} /></span>
        </div>
        <div className="board-column__tasks">
            {tasks.map(task => <TaskCardPreview key={task.idTask} taskData={task} />)}
        </div>
    </div>
);

export default TableColumn;
