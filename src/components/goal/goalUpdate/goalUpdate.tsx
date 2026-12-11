import { Button, DatePicker, Input, Modal, notification, Radio } from "antd";
import { quickNoticesEnabled } from "../../../utils/quickNotice";
import { useEffect, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { Palette } from "lucide-react";
import './goalUpdate.scss';
import { GoalType } from "../../../types/Goal/GoalType";
import { TypeofGoal } from "../../../types/Goal/TypeofGoal";
import { updateGoalAPI } from "../../../services/api.me.service";
import RichEditor2 from "../../richTextEditor/RichEditor2";
import TypeOfGoal from "../typeofGoal/typeofGoal";
import ButtonAddNewTypeofGoal from "../typeofGoal/typeofGoalAdd/buttonAddNewTypeofGoal";
import GoalStatusTag from "../GoalStatusTag";
import { getGoalStatus } from "../../../utils/goalStatus";
import { useI18n } from "../../../i18n/LanguageContext";

interface GoalUpdateProps {
    isModalOpen: boolean;
    setIsModalOpen: (open: boolean) => void;
    goal: GoalType;
    loadGoal: () => void;
    typeofGoalData: TypeofGoal[];
    allTypeofGoalData: TypeofGoal[];
    loadTypeofGoal: () => void;
    onCustomize?: (goal: GoalType) => void;
}

// "Edit goal" modal: details on the left, labels and appearance on the right
const GoalUpdate = ({ isModalOpen, setIsModalOpen, goal, loadGoal, typeofGoalData, allTypeofGoalData, loadTypeofGoal, onCustomize }: GoalUpdateProps) => {
    const { t } = useI18n();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [endDate, setEndDate] = useState<Dayjs | null>(null);
    const [isPublic, setIsPublic] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isModalOpen && goal) {
            setTitle(goal.title || "");
            // The editor needs HTML, plain text would not be shown
            const desc = goal.description ?? '';
            setDescription(/<[a-z][\s\S]*>/i.test(desc) ? desc : `<p>${desc}</p>`);
            setEndDate(goal.endDate ? dayjs(goal.endDate) : null);
            setIsPublic(!!goal.isPublic);
        }
    }, [isModalOpen, goal.idGoal]);

    const startDate = dayjs(goal.startDate).startOf('day');
    // The new deadline cannot be before the start date, nor in the past
    const minEndDate = startDate.isAfter(dayjs()) ? startDate : dayjs().startOf('day');

    const handleUpdateGoal = async () => {
        const plainDescription = description.replace(/<[^>]+>/g, '').trim();
        if (!title.trim() || !plainDescription || !endDate) {
            notification.error({
                message: t('form.missingFields'),
                description: t('form.missingFieldsDesc'),
            });
            return;
        }

        setSaving(true);
        const res = await updateGoalAPI(goal.idGoal, title.trim(), description, endDate.format('YYYY-MM-DD'), isPublic);
        setSaving(false);

        if (res.data) {
            if (quickNoticesEnabled()) notification.success({ message: t('goal.updated') });
            setIsModalOpen(false);
            loadGoal();
        } else {
            notification.error({ message: t('goal.updateFailed'), description: res.message });
        }
    };

    return (
        <Modal
            title={t('goal.editTitle')}
            open={isModalOpen}
            onOk={handleUpdateGoal}
            onCancel={() => setIsModalOpen(false)}
            confirmLoading={saving}
            maskClosable={false}
            okText={t('common.save')}
            cancelText={t('common.cancel')}
            width={960}
            destroyOnClose
        >
            <div className="goal-edit">
                <div className="goal-edit__main">
                    <label className="goal-edit__field">
                        <span>{t('form.title')}</span>
                        <Input value={title} maxLength={200} onChange={(event) => setTitle(event.target.value)} />
                    </label>
                    <div className="goal-edit__field">
                        <span>{t('form.description')}</span>
                        <RichEditor2 value={description} onChange={setDescription} />
                    </div>
                    <div className="goal-edit__row">
                        <label className="goal-edit__field">
                            <span>{t('form.startDate')}</span>
                            <DatePicker value={startDate} disabled style={{ width: '100%' }} format="DD/MM/YYYY" />
                        </label>
                        <label className="goal-edit__field">
                            <span>{t('form.endDate')}</span>
                            <DatePicker
                                value={endDate}
                                onChange={setEndDate}
                                format="DD/MM/YYYY"
                                style={{ width: '100%' }}
                                disabledDate={(day) => day.isBefore(minEndDate, 'day')}
                            />
                        </label>
                    </div>
                    <div className="goal-edit__field">
                        <span>{t('form.visibility')}</span>
                        <Radio.Group onChange={(e) => setIsPublic(e.target.value)} value={isPublic}>
                            <Radio value={true}>{t('form.public')}</Radio>
                            <Radio value={false}>{t('form.private')}</Radio>
                        </Radio.Group>
                    </div>
                </div>

                <aside className="goal-edit__side">
                    <section>
                        <h4>{t('goal.statusLabel')}</h4>
                        <div className="flex items-center gap-2">
                            <GoalStatusTag status={getGoalStatus(goal)} />
                            <span className="text-[var(--text-muted)] text-sm">{t('goal.progressValue', { value: goal.progress })}</span>
                        </div>
                    </section>

                    <section>
                        <h4>{t('label.title')}</h4>
                        <TypeOfGoal
                            idGoal={goal.idGoal}
                            typeofGoalData={typeofGoalData}
                            goal={goal}
                            loadGoal={loadGoal}
                            allTypeofGoalData={allTypeofGoalData}
                            loadTypeofGoal={loadTypeofGoal}
                        />
                        <ButtonAddNewTypeofGoal
                            idGoal={goal.idGoal}
                            goalData={goal}
                            loadGoal={loadGoal}
                            loadTypeofGoal={loadTypeofGoal}
                        />
                    </section>

                    {onCustomize && (
                        <section>
                            <h4>{t('appearance.title')}</h4>
                            <p className="text-[var(--text-muted)] text-sm mb-2">{t('appearance.editHint')}</p>
                            <Button icon={<Palette size={15} />} onClick={() => onCustomize(goal)}>
                                {t('appearance.customize')}
                            </Button>
                        </section>
                    )}
                </aside>
            </div>
        </Modal>
    )
}

export default GoalUpdate;
