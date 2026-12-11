import { Dropdown, MenuProps, message, Modal, notification, Progress, Tooltip } from "antd";
import { quickNoticesEnabled } from "../../../utils/quickNotice";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { Bookmark, CalendarDays, Ellipsis, KanbanSquare, Palette, Pencil, Trash2 } from "lucide-react";
import './goalComponent.scss';
import { GoalType } from "../../../types/Goal/GoalType";
import { TypeofGoal } from "../../../types/Goal/TypeofGoal";
import { deleteGoalAPI, setGoalBookmarkAPI } from "../../../services/api.me.service";
import TypeOfGoal from "../typeofGoal/typeofGoal";
import GoalStatusTag from "../GoalStatusTag";
import { getDaysLeft, getGoalStatus, STATUS_COLORS, stripHtml } from "../../../utils/goalStatus";
import { surfaceAppearance } from "../../../utils/appearance";
import { useI18n } from "../../../i18n/LanguageContext";

interface GoalProps {
    goalData: GoalType;
    loadGoal: () => void;
    typeofGoalData: TypeofGoal[];    // labels of this goal
    allTypeofGoalData: TypeofGoal[]; // every label
    loadTypeofGoal: () => void;
    onEdit: (goal: GoalType) => void;
    onCustomize: (goal: GoalType) => void;
}

const Goal = ({ goalData, loadGoal, typeofGoalData, allTypeofGoalData, loadTypeofGoal, onEdit, onCustomize }: GoalProps) => {
    const { t } = useI18n();
    const navigate = useNavigate();

    const [bookmarked, setBookmarked] = useState(goalData.isBookmarked);
    useEffect(() => setBookmarked(goalData.isBookmarked), [goalData.isBookmarked]);

    const status = getGoalStatus(goalData);
    const daysLeft = getDaysLeft(goalData.endDate);
    const look = surfaceAppearance(goalData.cardColor, goalData.background);
    const description = stripHtml(goalData.description);

    const deadlineText = (() => {
        switch (status) {
            case 'done': return t('goal.doneTitle');
            case 'overdue': return t('goal.overdueBy', { count: -daysLeft });
            case 'notStarted': return t('goal.startsIn', { count: dayjs(goalData.startDate).startOf('day').diff(dayjs().startOf('day'), 'day') });
            default: return daysLeft === 0 ? t('goal.dueToday') : t('goal.daysLeft', { count: daysLeft });
        }
    })();

    const toggleBookmark = async () => {
        const next = !bookmarked;
        setBookmarked(next);
        const res = await setGoalBookmarkAPI(goalData.idGoal, next);
        if (res.data) {
            if (quickNoticesEnabled()) message.success(next ? t('goal.savedToast') : t('goal.unsavedToast'));
            loadGoal();
        } else {
            setBookmarked(!next);
            notification.error({ message: t('common.error'), description: res.message });
        }
    };

    const confirmDelete = () => {
        Modal.confirm({
            title: t('goal.deleteTitle'),
            content: t('goal.deleteConfirm', { title: goalData.title }),
            okText: t('common.delete'),
            okButtonProps: { danger: true },
            cancelText: t('common.cancel'),
            onOk: async () => {
                const res = await deleteGoalAPI(goalData.idGoal);
                if (res.data) {
                    message.success(t('goal.deleted'));
                    loadGoal();
                } else {
                    notification.error({ message: t('common.error'), description: res.message });
                }
            },
        });
    };

    const items: MenuProps['items'] = [
        { key: 'open', icon: <KanbanSquare size={15} />, label: t('goal.openBoard') },
        { key: 'edit', icon: <Pencil size={15} />, label: t('common.edit') },
        { key: 'customize', icon: <Palette size={15} />, label: t('appearance.customize') },
        { type: 'divider' },
        { key: 'delete', icon: <Trash2 size={15} />, label: t('common.delete'), danger: true },
    ];

    const onMenuClick: MenuProps['onClick'] = ({ key, domEvent }) => {
        domEvent.stopPropagation();
        if (key === 'open') navigate(`/goal/${goalData.idGoal}/tasks`);
        if (key === 'edit') onEdit(goalData);
        if (key === 'customize') onCustomize(goalData);
        if (key === 'delete') confirmDelete();
    };

    const className = [
        'goal-card',
        look.hasCustomBackground ? 'goal-card--custom' : '',
        look.darkSurface ? 'goal-card--dark' : '',
    ].join(' ');

    return (
        <div className={className} style={look.style}>
            <div className="goal-card__top">
                <GoalStatusTag status={status} onDark={look.darkSurface} />
                <div className="goal-card__actions">
                    <Tooltip title={bookmarked ? t('goal.unsave') : t('goal.save')}>
                        <button
                            type="button"
                            className={`icon-btn ${bookmarked ? 'icon-btn--active' : ''}`}
                            onClick={toggleBookmark}
                            aria-pressed={bookmarked}
                            aria-label={bookmarked ? t('goal.unsave') : t('goal.save')}
                        >
                            <Bookmark size={17} fill={bookmarked ? 'currentColor' : 'none'} />
                        </button>
                    </Tooltip>
                    <Dropdown menu={{ items, onClick: onMenuClick }} trigger={['click']} placement="bottomRight">
                        <button type="button" className="icon-btn" aria-label={t('common.more')}>
                            <Ellipsis size={18} />
                        </button>
                    </Dropdown>
                </div>
            </div>

            <Link to={`/goal/${goalData.idGoal}/tasks`} className="goal-card__title">
                {goalData.title}
            </Link>

            <p className="goal-card__desc">{description || t('goal.noDescription')}</p>

            <TypeOfGoal
                maxItem={4}
                typeofGoalData={typeofGoalData}
                goal={goalData}
                loadGoal={loadGoal}
                idGoal={goalData.idGoal}
                allTypeofGoalData={allTypeofGoalData}
                loadTypeofGoal={loadTypeofGoal}
            />

            <div className="goal-card__progress">
                <Progress
                    percent={goalData.progress}
                    showInfo={false}
                    size="small"
                    strokeColor={STATUS_COLORS[status]}
                    trailColor="rgba(127,127,127,0.22)"
                />
                <span>{goalData.progress}%</span>
            </div>

            <div className="goal-card__footer">
                <span className="goal-card__dates">
                    <CalendarDays size={14} />
                    {dayjs(goalData.startDate).format('DD/MM')} – {dayjs(goalData.endDate).format('DD/MM/YYYY')}
                </span>
                <span className={`goal-card__deadline goal-card__deadline--${status}`}>
                    {deadlineText}
                    {status === 'done' && <img src="/images/firework.png" alt="" className="w-4 ml-1" />}
                </span>
            </div>
        </div>
    )
}

export default Goal;
