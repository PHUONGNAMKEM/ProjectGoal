import { Button, Checkbox, CheckboxProps, ColorPicker, Divider, Flex, Input, Modal, notification, Popconfirm } from "antd";
import { useEffect, useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";
import { Pencil, Trash2, X } from "lucide-react";
import { GoalType } from "../../../../types/Goal/GoalType";
import { TypeofGoal } from "../../../../types/Goal/TypeofGoal";
import { addTypeofGoalToGoalTypeAPI, deleteAllTypeofGoalAPI, deleteTypeofGoalAPI, updateTypeofGoalAPI } from "../../../../services/api.me.service";
import ButtonAddNewTypeofGoal from "../typeofGoalAdd/buttonAddNewTypeofGoal";
import { labelTagClass } from "../typeofGoal";
import { useI18n } from "../../../../i18n/LanguageContext";

interface TypeofGoalUpdateProps {
    isModalTypeofGoalUpdateOpen: boolean;
    setIsModalTypeofGoalUpdateOpen: (open: boolean) => void;
    typeofGoalData?: TypeofGoal[];
    loadGoal: () => void;
    allTypeofGoalData: TypeofGoal[];
    goal: GoalType;
    loadTypeofGoal: () => void;
}

// Pick the labels of a goal, and create / edit / delete labels
const TypeofGoalUpdate = ({ isModalTypeofGoalUpdateOpen, setIsModalTypeofGoalUpdateOpen, typeofGoalData = [], goal, loadGoal, allTypeofGoalData, loadTypeofGoal }: TypeofGoalUpdateProps) => {
    const { t } = useI18n();
    const [nameType, setNameType] = useState("");
    const [theme, setTheme] = useState("#1677ff");
    const [idTypeGoal, setIdTypeGoal] = useState<number>(0);
    const [isModalUpdateOpen, setIsModalUpdateOpen] = useState(false);
    // Checked state shown right after a click, until the reloaded goal arrives
    const [pendingChecked, setPendingChecked] = useState<Record<number, boolean>>({});
    // Labels whose request is still running: their checkbox is locked (no double request)
    const [busyIds, setBusyIds] = useState<number[]>([]);

    useEffect(() => {
        setPendingChecked({});
    }, [typeofGoalData]);

    const isChecked = (id: number) =>
        pendingChecked[id] ?? typeofGoalData.some(gt => gt.idTypeGoal === id);

    const reload = () => {
        loadGoal();
        loadTypeofGoal();
    };

    const openEdit = (type: TypeofGoal) => {
        setNameType(type.nameType);
        setTheme(type.theme || '#1677ff');
        setIdTypeGoal(type.idTypeGoal);
        setIsModalUpdateOpen(true);
    };

    const handleUpdateTypeofGoal = async () => {
        if (!nameType.trim() || !theme.trim()) {
            notification.error({ message: t('form.missingFields'), description: t('label.nameRequired') });
            return;
        }

        const res = await updateTypeofGoalAPI(nameType.trim(), theme, idTypeGoal);
        if (res?.data) {
            setIsModalUpdateOpen(false);
            reload();
        } else {
            notification.error({ message: t('label.updateFailed'), description: res.message });
        }
    }

    // Remove the label from this goal only
    const handleRemoveFromGoal = async (id: number) => {
        const res = await deleteTypeofGoalAPI(id, goal.idGoal);
        if (res?.data) reload();
        else notification.error({ message: t('common.error'), description: res.message });
    };

    // Delete the label everywhere
    const handleDeleteLabel = async (id: number) => {
        const res = await deleteAllTypeofGoalAPI(id);
        if (res?.data) {
            setIsModalUpdateOpen(false);
            reload();
        } else {
            notification.error({ message: t('common.error'), description: res.message });
        }
    };

    const handleSelectTypeofGoal: CheckboxProps['onChange'] = async (e) => {
        const id = Number(e.target.value);
        const checked = e.target.checked;
        if (busyIds.includes(id)) return;

        setBusyIds(ids => [...ids, id]);
        setPendingChecked(prev => ({ ...prev, [id]: checked }));
        const res = checked
            ? await addTypeofGoalToGoalTypeAPI(id, goal.idGoal)
            : await deleteTypeofGoalAPI(id, goal.idGoal);
        setBusyIds(ids => ids.filter(busyId => busyId !== id));

        if (res.data) {
            reload();
        } else {
            setPendingChecked(prev => {
                const next = { ...prev };
                delete next[id];
                return next;
            });
            notification.error({ message: t('common.error'), description: res.message });
        }
    };

    return (
        <>
            <Modal
                title={t('label.manageTitle', { title: goal.title })}
                open={isModalTypeofGoalUpdateOpen}
                onCancel={() => setIsModalTypeofGoalUpdateOpen(false)}
                maskClosable
                footer={[
                    <Button key="ok" type="primary" onClick={() => setIsModalTypeofGoalUpdateOpen(false)}>
                        {t('common.done')}
                    </Button>
                ]}
            >
                <Divider>{t('label.allLabels')}</Divider>
                <div>
                    {allTypeofGoalData.length === 0 && (
                        <p className="text-center text-[var(--text-muted)]">{t('label.empty')}</p>
                    )}
                    {allTypeofGoalData.map(type => (
                        <Flex justify="space-between" align="center" gap={12} className="mb-1.5" key={type.idTypeGoal}>
                            <Checkbox
                                value={type.idTypeGoal}
                                checked={isChecked(type.idTypeGoal)}
                                disabled={busyIds.includes(type.idTypeGoal)}
                                onChange={handleSelectTypeofGoal}
                            />
                            <div
                                className={`flex-1 ${labelTagClass}`}
                                style={{ '--primary': type?.theme || '#1677ff', fontWeight: 500 } as React.CSSProperties}
                            >
                                {type?.nameType}
                            </div>
                            <Pencil size={18} className="cursor-pointer text-[var(--text-muted)]" onClick={() => openEdit(type)} />
                        </Flex>
                    ))}
                </div>

                <Divider>{t('label.thisGoal')}</Divider>
                <div className="flex flex-col gap-1.5">
                    {typeofGoalData.length === 0 && (
                        <p className="text-center text-[var(--text-muted)]">{t('label.noneOnGoal')}</p>
                    )}
                    {typeofGoalData.map(type => (
                        <div
                            key={type.idTypeGoal}
                            className={`flex items-center justify-between ${labelTagClass}`}
                            style={{ '--primary': type?.theme || '#1677ff', fontWeight: 500 } as React.CSSProperties}
                        >
                            {type?.nameType}
                            <X size={18} className="cursor-pointer opacity-70 hover:opacity-100"
                                onClick={() => handleRemoveFromGoal(type.idTypeGoal)} />
                        </div>
                    ))}
                </div>

                <div className="mt-3">
                    <ButtonAddNewTypeofGoal
                        idGoal={goal.idGoal}
                        goalData={goal}
                        loadGoal={loadGoal}
                        loadTypeofGoal={loadTypeofGoal}
                    />
                </div>
            </Modal>

            <Modal
                title={t('label.editTitle')}
                open={isModalUpdateOpen}
                onOk={handleUpdateTypeofGoal}
                onCancel={() => setIsModalUpdateOpen(false)}
                maskClosable={false}
                okText={t('common.save')}
                cancelText={t('common.cancel')}
            >
                <div className="flex flex-col gap-4 pt-2">
                    <label className="flex flex-col gap-1.5">
                        <span className="text-sm font-medium text-[var(--text-secondary)]">{t('label.name')}</span>
                        <Input value={nameType} maxLength={100} onChange={(e) => setNameType(e.target.value)} />
                    </label>
                    <div className="flex flex-col gap-1.5">
                        <span className="text-sm font-medium text-[var(--text-secondary)]">{t('label.color')}</span>
                        <ColorPicker value={theme} showText disabledAlpha onChangeComplete={(color) => setTheme(color.toHexString())} />
                    </div>
                    <div>
                        <Popconfirm
                            title={t('label.deleteTitle')}
                            description={t('label.deleteConfirm')}
                            okText={t('common.delete')}
                            cancelText={t('common.cancel')}
                            okButtonProps={{ danger: true }}
                            icon={<DeleteOutlined style={{ color: 'red' }} />}
                            onConfirm={() => handleDeleteLabel(idTypeGoal)}
                        >
                            <Button danger icon={<Trash2 size={15} />}>{t('label.deleteEverywhere')}</Button>
                        </Popconfirm>
                    </div>
                </div>
            </Modal>
        </>
    );
}

export default TypeofGoalUpdate;
