import { Button, DatePicker, Image, Input, Modal, notification, Radio, Upload, UploadFile, UploadProps } from "antd";
import { quickNoticesEnabled } from "../../../utils/quickNotice";
import { useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { PlusOutlined } from "@ant-design/icons";
import { LayoutTemplate } from "lucide-react";
import { RcFile } from "antd/es/upload";
import { useNavigate } from "react-router-dom";
import TextArea from "antd/es/input/TextArea";
import './goalAdd.scss';
import { createGoalAPI } from "../../../services/api.me.service";
import { useI18n } from "../../../i18n/LanguageContext";
import { ACCEPTED_IMAGE_TYPES, compressImage, MAX_UPLOAD_MB } from "../../../utils/compressImage";

interface GoalAddProps {
    isModalOpen: boolean;
    setIsModalOpen: (open: boolean) => void;
    loadGoal: () => void;
}

const getBase64 = (file: RcFile): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });

const GoalAdd = ({ isModalOpen, setIsModalOpen, loadGoal }: GoalAddProps) => {
    const { t } = useI18n();
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [startDate, setStartDate] = useState<Dayjs | null>(dayjs());
    const [endDate, setEndDate] = useState<Dayjs | null>(null);
    const [isPublic, setIsPublic] = useState(false);
    const [saving, setSaving] = useState(false);

    const [background, setBackground] = useState<RcFile | null>(null);
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [previewImage, setPreviewImage] = useState('');
    const [previewOpen, setPreviewOpen] = useState(false);

    const today = dayjs().startOf('day');

    const resetAndClose = () => {
        setIsModalOpen(false);
        setTitle("");
        setDescription("");
        setStartDate(dayjs());
        setEndDate(null);
        setIsPublic(false);
        setBackground(null);
        setFileList([]);
        setPreviewImage('');
    };

    const handleCreateGoal = async () => {
        if (!title.trim() || !description.trim() || !startDate || !endDate) {
            notification.error({
                message: t('form.missingFields'),
                description: t('form.missingFieldsDesc'),
            });
            return;
        }

        setSaving(true);
        // shrink the card image in the browser first; the server stores the small copy
        let image: File | null = null;
        if (background) {
            try {
                image = await compressImage(background);
            } catch {
                setSaving(false);
                notification.error({ message: t('appearance.invalidImage') });
                return;
            }
            if (image.size > MAX_UPLOAD_MB * 1024 * 1024) {
                setSaving(false);
                notification.error({ message: t('appearance.imageTooLarge', { size: MAX_UPLOAD_MB }) });
                return;
            }
        }

        const res = await createGoalAPI(
            title.trim(),
            description.trim(),
            startDate.format('YYYY-MM-DD'),
            endDate.format('YYYY-MM-DD'),
            isPublic,
            image,
        );
        setSaving(false);

        if (res.data) {
            if (quickNoticesEnabled()) notification.success({ message: t('goal.created') });
            resetAndClose();
            loadGoal();
        } else {
            notification.error({ message: t('goal.createFailed'), description: res.message });
        }
    };

    const handleChangeFile: UploadProps['onChange'] = ({ fileList: newFileList }) => {
        setFileList(newFileList);
        setBackground((newFileList[0]?.originFileObj as RcFile) ?? null);
    };

    const handlePreview = async (file: UploadFile) => {
        if (!file.url && !file.preview) {
            file.preview = await getBase64(file.originFileObj as RcFile);
        }
        setPreviewImage(file.url || (file.preview as string));
        setPreviewOpen(true);
    };

    return (
        <Modal
            title={t('goal.createTitle')}
            open={isModalOpen}
            onOk={handleCreateGoal}
            onCancel={resetAndClose}
            confirmLoading={saving}
            maskClosable={false}
            okText={t('common.create')}
            cancelText={t('common.cancel')}
        >
            <div className="goal-add">
                <button type="button" className="goal-add__template" onClick={() => { resetAndClose(); navigate('/templates'); }}>
                    <LayoutTemplate size={18} />
                    <span>
                        <strong>{t('goal.startFromTemplate')}</strong>
                        <small>{t('goal.startFromTemplateHint')}</small>
                    </span>
                </button>

                <label className="goal-add__field">
                    <span>{t('form.title')}</span>
                    <Input
                        placeholder={t('goal.titlePlaceholder')}
                        value={title}
                        maxLength={200}
                        onChange={(event) => setTitle(event.target.value)} />
                </label>
                <label className="goal-add__field">
                    <span>{t('form.description')}</span>
                    <TextArea
                        placeholder={t('goal.descriptionPlaceholder')}
                        autoSize={{ minRows: 2, maxRows: 6 }}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </label>
                <div className="grid grid-cols-2 gap-3">
                    <label className="goal-add__field">
                        <span>{t('form.startDate')}</span>
                        <DatePicker
                            value={startDate}
                            format="DD/MM/YYYY"
                            onChange={(date) => {
                                setStartDate(date);
                                if (date && endDate && endDate.isBefore(date, 'day')) setEndDate(null);
                            }}
                            disabledDate={(day) => day.isBefore(today, 'day')}
                            style={{ width: '100%' }}
                        />
                    </label>
                    <label className="goal-add__field">
                        <span>{t('form.endDate')}</span>
                        <DatePicker
                            value={endDate}
                            format="DD/MM/YYYY"
                            onChange={setEndDate}
                            disabledDate={(day) => day.isBefore(startDate ?? today, 'day')}
                            style={{ width: '100%' }}
                        />
                    </label>
                </div>
                <div className="goal-add__field">
                    <span>{t('form.visibility')}</span>
                    <Radio.Group onChange={(e) => setIsPublic(e.target.value)} value={isPublic}>
                        <Radio value={true}>{t('form.public')}</Radio>
                        <Radio value={false}>{t('form.private')}</Radio>
                    </Radio.Group>
                </div>

                <div className="goal-add__field">
                    <span>{t('goal.cardImageOptional')}</span>
                    <Upload
                        listType="picture-card"
                        accept={ACCEPTED_IMAGE_TYPES.join(',')}
                        fileList={fileList}
                        beforeUpload={() => false}
                        onPreview={handlePreview}
                        onChange={handleChangeFile}
                        maxCount={1}
                    >
                        {fileList.length >= 1 ? null : (
                            <button style={{ border: 0, background: 'none', color: 'inherit' }} type="button">
                                <PlusOutlined />
                                <div style={{ marginTop: 8 }}>{t('common.upload')}</div>
                            </button>
                        )}
                    </Upload>
                    {previewImage && (
                        <Image
                            wrapperStyle={{ display: 'none' }}
                            preview={{
                                visible: previewOpen,
                                onVisibleChange: (visible) => setPreviewOpen(visible),
                                afterOpenChange: (visible) => !visible && setPreviewImage(''),
                            }}
                            src={previewImage}
                        />
                    )}
                </div>
            </div>
        </Modal>
    )
}

export const GoalAddButtonLabel = ({ onClick }: { onClick: () => void }) => {
    const { t } = useI18n();
    return <Button type="primary" icon={<PlusOutlined />} onClick={onClick}>{t('goal.addNew')}</Button>;
};

export default GoalAdd;
