import { Localized } from "../i18n/LanguageContext";
import { GoalType } from "../types/Goal/GoalType";
import { normalizeText } from "../utils/goalStatus";

export type TemplateCategory = 'career' | 'learning' | 'health' | 'finance' | 'personal' | 'study';

export interface TemplateTask {
    title: Localized;
    day: number; // due date = start date + day
}

export interface TemplateColumn {
    title: Localized;
    tasks: TemplateTask[];
}

export interface GoalTemplate {
    id: string;
    category: TemplateCategory;
    color: string;          // card color of the created goal
    durationDays: number;
    level: 'easy' | 'medium' | 'hard';
    keywords: string[];     // used to suggest templates (no accents, lowercase)
    title: Localized;
    description: Localized;
    columns: TemplateColumn[];
}

export const CATEGORY_META: Record<TemplateCategory, { label: Localized; color: string }> = {
    career: { label: { en: 'Career', vi: 'Sự nghiệp' }, color: '#1677ff' },
    learning: { label: { en: 'Learning', vi: 'Học tập' }, color: '#722ed1' },
    health: { label: { en: 'Health', vi: 'Sức khỏe' }, color: '#52c41a' },
    finance: { label: { en: 'Finance', vi: 'Tài chính' }, color: '#faad14' },
    personal: { label: { en: 'Personal growth', vi: 'Phát triển bản thân' }, color: '#eb2f96' },
    study: { label: { en: 'School', vi: 'Trường lớp' }, color: '#13c2c2' },
};

const task = (en: string, vi: string, day: number): TemplateTask => ({ title: { en, vi }, day });

export const GOAL_TEMPLATES: GoalTemplate[] = [
    {
        id: 'first-dev-job',
        category: 'career',
        color: '#e6f4ff',
        durationDays: 45,
        level: 'medium',
        keywords: ['job', 'career', 'cv', 'interview', 'salary', 'developer', 'viec', 'luong', 'phong van', 'fresher', 'intern', 'thuc tap'],
        title: { en: 'Land your first developer job', vi: 'Có công việc lập trình đầu tiên' },
        description: {
            en: 'From a polished CV to a signed offer in 6 weeks: prepare, practice, then apply with a clear plan.',
            vi: 'Từ CV chỉn chu đến lời mời làm việc trong 6 tuần: chuẩn bị, luyện tập rồi ứng tuyển có kế hoạch.',
        },
        columns: [
            {
                title: { en: 'Prepare', vi: 'Chuẩn bị' },
                tasks: [
                    task('Rewrite the CV around 2–3 strongest projects', 'Viết lại CV xoay quanh 2–3 dự án nổi bật nhất', 3),
                    task('Update LinkedIn and GitHub profile', 'Cập nhật LinkedIn và hồ sơ GitHub', 5),
                    task('List 20 target companies', 'Lập danh sách 20 công ty mục tiêu', 7),
                ],
            },
            {
                title: { en: 'Practice', vi: 'Luyện tập' },
                tasks: [
                    task('Solve 30 easy/medium coding problems', 'Giải 30 bài code mức dễ/trung bình', 21),
                    task('Prepare 5 STAR stories for behavioral questions', 'Chuẩn bị 5 câu chuyện STAR cho câu hỏi hành vi', 24),
                    task('Do 2 mock interviews with a friend', 'Phỏng vấn thử 2 buổi với bạn bè', 28),
                ],
            },
            {
                title: { en: 'Apply', vi: 'Ứng tuyển' },
                tasks: [
                    task('Send 10 tailored applications', 'Gửi 10 hồ sơ đã chỉnh theo từng công ty', 35),
                    task('Follow up every application after 1 week', 'Liên hệ lại mỗi hồ sơ sau 1 tuần', 40),
                    task('Compare offers and negotiate', 'So sánh các offer và thương lượng', 45),
                ],
            },
        ],
    },
    {
        id: 'ielts-6-5',
        category: 'learning',
        color: '#f9f0ff',
        durationDays: 90,
        level: 'hard',
        keywords: ['english', 'ielts', 'toeic', 'language', 'tieng anh', 'ngoai ngu', 'speaking', 'writing'],
        title: { en: 'Reach IELTS 6.5', vi: 'Đạt IELTS 6.5' },
        description: {
            en: 'A 3-month plan: build vocabulary and grammar, train each skill, then take full practice tests.',
            vi: 'Kế hoạch 3 tháng: xây nền từ vựng và ngữ pháp, luyện từng kỹ năng, rồi làm đề thi thử hoàn chỉnh.',
        },
        columns: [
            {
                title: { en: 'Foundation (month 1)', vi: 'Nền tảng (tháng 1)' },
                tasks: [
                    task('Take a placement test to know your level', 'Làm bài kiểm tra đầu vào để biết trình độ', 2),
                    task('Learn 600 academic words (20/day)', 'Học 600 từ học thuật (20 từ/ngày)', 30),
                    task('Review the 12 tenses and complex sentences', 'Ôn 12 thì và câu phức', 25),
                ],
            },
            {
                title: { en: 'Skills (month 2)', vi: 'Kỹ năng (tháng 2)' },
                tasks: [
                    task('Listening: 3 Cambridge tests per week', 'Listening: 3 đề Cambridge mỗi tuần', 60),
                    task('Reading: practise timing, 20 min per passage', 'Reading: luyện tốc độ, 20 phút mỗi bài', 60),
                    task('Writing: 8 Task 2 essays with feedback', 'Writing: 8 bài Task 2 có người chữa', 55),
                    task('Speaking: record 3 answers every day', 'Speaking: ghi âm 3 câu trả lời mỗi ngày', 60),
                ],
            },
            {
                title: { en: 'Exam (month 3)', vi: 'Luyện đề (tháng 3)' },
                tasks: [
                    task('Take 4 full mock tests', 'Làm 4 đề thi thử hoàn chỉnh', 80),
                    task('Fix the 3 most common mistakes', 'Sửa 3 lỗi hay mắc nhất', 85),
                    task('Book and take the real test', 'Đăng ký và đi thi thật', 90),
                ],
            },
        ],
    },
    {
        id: 'react-fundamentals',
        category: 'learning',
        color: '#e6fffb',
        durationDays: 60,
        level: 'medium',
        keywords: ['react', 'javascript', 'typescript', 'frontend', 'code', 'coding', 'lap trinh', 'web', 'angular', 'prisma', 'hoc'],
        title: { en: 'Master React fundamentals', vi: 'Nắm vững nền tảng React' },
        description: {
            en: 'Learn components, hooks, routing and data fetching, then ship a real project to your portfolio.',
            vi: 'Học component, hook, routing và gọi API, rồi hoàn thành một dự án thật cho portfolio.',
        },
        columns: [
            {
                title: { en: 'Learn', vi: 'Học' },
                tasks: [
                    task('JSX, components and props', 'JSX, component và props', 5),
                    task('State, effects and custom hooks', 'State, effect và custom hook', 12),
                    task('React Router and forms', 'React Router và form', 18),
                    task('Fetch data and handle loading / errors', 'Gọi API, xử lý loading / lỗi', 24),
                ],
            },
            {
                title: { en: 'Build', vi: 'Thực hành' },
                tasks: [
                    task('Build a to-do app with local storage', 'Làm app to-do lưu bằng local storage', 30),
                    task('Build a dashboard that calls a public API', 'Làm dashboard gọi một API công khai', 42),
                ],
            },
            {
                title: { en: 'Ship', vi: 'Hoàn thiện' },
                tasks: [
                    task('Write tests for the main components', 'Viết test cho các component chính', 50),
                    task('Deploy the project and write a README', 'Deploy dự án và viết README', 56),
                    task('Add it to your CV and portfolio', 'Đưa dự án vào CV và portfolio', 60),
                ],
            },
        ],
    },
    {
        id: 'fit-8-weeks',
        category: 'health',
        color: '#f6ffed',
        durationDays: 56,
        level: 'medium',
        keywords: ['fit', 'gym', 'weight', 'health', 'workout', 'suc khoe', 'giam can', 'tap', 'the duc'],
        title: { en: 'Get fit in 8 weeks', vi: 'Khỏe hơn sau 8 tuần' },
        description: {
            en: 'Three workouts a week, better meals and enough sleep: small habits that add up.',
            vi: 'Ba buổi tập mỗi tuần, ăn uống tốt hơn và ngủ đủ: những thói quen nhỏ tạo thay đổi lớn.',
        },
        columns: [
            {
                title: { en: 'Weeks 1–2', vi: 'Tuần 1–2' },
                tasks: [
                    task('Measure weight, waist and a photo', 'Đo cân nặng, vòng eo và chụp ảnh', 1),
                    task('Plan 3 workouts per week', 'Lên lịch 3 buổi tập mỗi tuần', 2),
                    task('Sleep 7+ hours for 10 nights', 'Ngủ đủ 7 tiếng trong 10 đêm', 14),
                ],
            },
            {
                title: { en: 'Weeks 3–5', vi: 'Tuần 3–5' },
                tasks: [
                    task('Cook at home 4 days a week', 'Tự nấu ăn 4 ngày mỗi tuần', 35),
                    task('Increase the weights or reps every week', 'Tăng tạ hoặc số lần mỗi tuần', 35),
                    task('Walk 8,000 steps a day', 'Đi bộ 8.000 bước mỗi ngày', 35),
                ],
            },
            {
                title: { en: 'Weeks 6–8', vi: 'Tuần 6–8' },
                tasks: [
                    task('Try a new sport or class', 'Thử một môn thể thao hoặc lớp mới', 45),
                    task('Measure again and compare', 'Đo lại và so sánh', 56),
                ],
            },
        ],
    },
    {
        id: 'first-5k',
        category: 'health',
        color: '#fff2e8',
        durationDays: 42,
        level: 'easy',
        keywords: ['run', 'running', '5k', 'marathon', 'chay', 'chay bo', 'suc khoe'],
        title: { en: 'Run your first 5K', vi: 'Chạy được 5 km đầu tiên' },
        description: {
            en: 'A gentle 6-week run–walk plan to go from the couch to 5 km without stopping.',
            vi: 'Lộ trình chạy xen kẽ đi bộ 6 tuần, từ chưa từng chạy đến chạy liền 5 km.',
        },
        columns: [
            {
                title: { en: 'Start', vi: 'Khởi động' },
                tasks: [
                    task('Get good running shoes', 'Chọn một đôi giày chạy phù hợp', 2),
                    task('Week 1–2: run 1 min / walk 2 min × 8', 'Tuần 1–2: chạy 1 phút / đi 2 phút × 8', 14),
                ],
            },
            {
                title: { en: 'Build up', vi: 'Tăng dần' },
                tasks: [
                    task('Week 3–4: run 5 min / walk 1 min × 4', 'Tuần 3–4: chạy 5 phút / đi 1 phút × 4', 28),
                    task('Run 3 km without stopping', 'Chạy liền 3 km', 32),
                ],
            },
            {
                title: { en: 'Race', vi: 'Về đích' },
                tasks: [
                    task('Week 5–6: run 20–30 min easy', 'Tuần 5–6: chạy nhẹ 20–30 phút', 40),
                    task('Run 5 km and celebrate', 'Chạy 5 km và ăn mừng', 42),
                ],
            },
        ],
    },
    {
        id: 'emergency-fund',
        category: 'finance',
        color: '#fffbe6',
        durationDays: 90,
        level: 'medium',
        keywords: ['money', 'save', 'saving', 'budget', 'finance', 'tiet kiem', 'tien', 'tai chinh', 'earn', 'salary', 'luong'],
        title: { en: 'Build an emergency fund', vi: 'Xây quỹ dự phòng khẩn cấp' },
        description: {
            en: 'Track spending, cut what does not matter and automatically save 3 months of expenses.',
            vi: 'Theo dõi chi tiêu, cắt bớt khoản không cần thiết và tự động tiết kiệm đủ 3 tháng chi phí.',
        },
        columns: [
            {
                title: { en: 'Understand', vi: 'Hiểu dòng tiền' },
                tasks: [
                    task('Track every expense for 2 weeks', 'Ghi lại mọi khoản chi trong 2 tuần', 14),
                    task('Calculate 3 months of essential costs', 'Tính tổng chi phí thiết yếu của 3 tháng', 16),
                ],
            },
            {
                title: { en: 'Plan', vi: 'Lập kế hoạch' },
                tasks: [
                    task('Set a monthly budget (50/30/20)', 'Đặt ngân sách tháng theo quy tắc 50/30/20', 20),
                    task('Cancel 2 subscriptions you do not use', 'Hủy 2 dịch vụ trả phí không dùng tới', 21),
                    task('Open a separate savings account', 'Mở một tài khoản tiết kiệm riêng', 25),
                ],
            },
            {
                title: { en: 'Save', vi: 'Tích lũy' },
                tasks: [
                    task('Automate a transfer on payday', 'Cài chuyển tiền tự động vào ngày nhận lương', 30),
                    task('Reach 50% of the target', 'Đạt 50% mục tiêu', 60),
                    task('Reach 100% of the target', 'Đạt 100% mục tiêu', 90),
                ],
            },
        ],
    },
    {
        id: 'read-6-books',
        category: 'personal',
        color: '#fff0f6',
        durationDays: 90,
        level: 'easy',
        keywords: ['read', 'reading', 'book', 'books', 'doc', 'doc sach', 'sach'],
        title: { en: 'Read 6 books in 3 months', vi: 'Đọc 6 cuốn sách trong 3 tháng' },
        description: {
            en: 'Two books a month with 20 minutes of reading a day and short notes after each book.',
            vi: 'Hai cuốn mỗi tháng với 20 phút đọc mỗi ngày và ghi chú ngắn sau mỗi cuốn.',
        },
        columns: [
            {
                title: { en: 'Month 1', vi: 'Tháng 1' },
                tasks: [
                    task('Pick 6 books and order them', 'Chọn 6 cuốn sách và đặt mua', 3),
                    task('Book 1 + one-page notes', 'Cuốn 1 + ghi chú một trang', 15),
                    task('Book 2 + one-page notes', 'Cuốn 2 + ghi chú một trang', 30),
                ],
            },
            {
                title: { en: 'Month 2', vi: 'Tháng 2' },
                tasks: [
                    task('Book 3 + one-page notes', 'Cuốn 3 + ghi chú một trang', 45),
                    task('Book 4 + one-page notes', 'Cuốn 4 + ghi chú một trang', 60),
                ],
            },
            {
                title: { en: 'Month 3', vi: 'Tháng 3' },
                tasks: [
                    task('Book 5 + one-page notes', 'Cuốn 5 + ghi chú một trang', 75),
                    task('Book 6 + share your top 3 ideas', 'Cuốn 6 + chia sẻ 3 ý tưởng tâm đắc nhất', 90),
                ],
            },
        ],
    },
    {
        id: 'morning-routine',
        category: 'personal',
        color: '#fff7e6',
        durationDays: 30,
        level: 'easy',
        keywords: ['habit', 'routine', 'morning', 'productivity', 'thoi quen', 'buoi sang', 'ky luat'],
        title: { en: 'Build a morning routine', vi: 'Xây dựng thói quen buổi sáng' },
        description: {
            en: '30 days to wake up at the same time and start the day with exercise, planning and focus.',
            vi: '30 ngày để dậy cùng một giờ và bắt đầu ngày mới với vận động, lên kế hoạch và tập trung.',
        },
        columns: [
            {
                title: { en: 'Week 1', vi: 'Tuần 1' },
                tasks: [
                    task('Choose a fixed wake-up time', 'Chọn giờ thức dậy cố định', 1),
                    task('No phone for the first 30 minutes', 'Không dùng điện thoại 30 phút đầu ngày', 7),
                ],
            },
            {
                title: { en: 'Weeks 2–3', vi: 'Tuần 2–3' },
                tasks: [
                    task('10 minutes of stretching or a walk', '10 phút giãn cơ hoặc đi bộ', 21),
                    task('Write the 3 most important tasks of the day', 'Viết ra 3 việc quan trọng nhất trong ngày', 21),
                ],
            },
            {
                title: { en: 'Week 4', vi: 'Tuần 4' },
                tasks: [
                    task('One hour of deep work before noon', 'Một giờ làm việc tập trung trước buổi trưa', 28),
                    task('Review the month and adjust the routine', 'Nhìn lại cả tháng và điều chỉnh thói quen', 30),
                ],
            },
        ],
    },
    {
        id: 'internship-report',
        category: 'study',
        color: '#e6fffb',
        durationDays: 60,
        level: 'hard',
        keywords: ['report', 'thesis', 'internship', 'school', 'university', 'bao cao', 'thuc tap', 'do an', 'luan van', 'tot nghiep'],
        title: { en: 'Finish the internship report', vi: 'Hoàn thành báo cáo thực tập' },
        description: {
            en: 'Plan, write and present your internship or graduation report on time, chapter by chapter.',
            vi: 'Lên dàn ý, viết và bảo vệ báo cáo thực tập hoặc đồ án tốt nghiệp đúng hạn, từng chương một.',
        },
        columns: [
            {
                title: { en: 'Plan', vi: 'Lên kế hoạch' },
                tasks: [
                    task('Agree on the outline with the mentor', 'Thống nhất dàn ý với người hướng dẫn', 5),
                    task('Collect screenshots, data and documents', 'Thu thập ảnh chụp, số liệu và tài liệu', 10),
                ],
            },
            {
                title: { en: 'Write', vi: 'Viết' },
                tasks: [
                    task('Chapter 1: company and context', 'Chương 1: giới thiệu công ty và bối cảnh', 18),
                    task('Chapter 2: technologies used', 'Chương 2: công nghệ sử dụng', 26),
                    task('Chapter 3: what you built and results', 'Chương 3: sản phẩm đã làm và kết quả', 38),
                    task('Conclusion, references and formatting', 'Kết luận, tài liệu tham khảo và định dạng', 45),
                ],
            },
            {
                title: { en: 'Present', vi: 'Bảo vệ' },
                tasks: [
                    task('Get feedback and fix the report', 'Nhận góp ý và chỉnh sửa báo cáo', 50),
                    task('Prepare the slides and a demo', 'Chuẩn bị slide và demo', 55),
                    task('Rehearse the presentation twice', 'Tập thuyết trình hai lần', 58),
                ],
            },
        ],
    },
];

export const templateTaskCount = (template: GoalTemplate) =>
    template.columns.reduce((sum, column) => sum + column.tasks.length, 0);

/**
 * Suggest templates for a user:
 * 1. templates whose keywords match the user's goals and labels
 * 2. then categories the user has no goal in yet (to try something new)
 * Templates already used (same title) are skipped.
 */
export const suggestTemplates = (goals: GoalType[], limit = 3): GoalTemplate[] => {
    // whole words only: "tien" (money) must not match "tieng anh" (English)
    const userText = ' ' + normalizeText(goals.map(g =>
        [g.title, ...g.goalTypes.map(gt => gt.typeofGoal?.nameType ?? '')].join(' ')
    ).join(' ')).replace(/[^a-z0-9]+/g, ' ') + ' ';
    const usedTitles = new Set(goals.map(g => normalizeText(g.title)));

    const available = GOAL_TEMPLATES.filter(tpl =>
        !usedTitles.has(normalizeText(tpl.title.en)) && !usedTitles.has(normalizeText(tpl.title.vi))
    );

    const scored = available.map((tpl, index) => ({
        tpl,
        index,
        score: tpl.keywords.filter(keyword => userText.includes(` ${keyword} `)).length,
    }));

    const usedCategories = new Set(scored.filter(s => s.score > 0).map(s => s.tpl.category));

    return scored
        .sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            // new categories before categories that already have a match
            const newA = usedCategories.has(a.tpl.category) ? 1 : 0;
            const newB = usedCategories.has(b.tpl.category) ? 1 : 0;
            if (newA !== newB) return newA - newB;
            return a.index - b.index;
        })
        .slice(0, limit)
        .map(s => s.tpl);
};
