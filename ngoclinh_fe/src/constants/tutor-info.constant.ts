export interface TutorNavLinkItem {
  label: string;
  href: string;
}

export interface TutorNotebookWord {
  hanzi: string;
  pinyin: string;
  meaning: string;
}

export interface TutorNotebookSentence {
  hanzi: string;
  sub: string;
}

export interface TutorNotebookQuiz {
  hanzi: string;
  options: string[];
  correctIndex: number;
}

export interface TutorProfileRow {
  label: string;
  value: string;
}

export interface TutorSecondarySubject {
  symbol: string;
  title: string;
  description: string;
  actionLabel: string;
}

export interface TutorHskLevelItem {
  key: string;
  tabTitle: string;
  tabSubtitle: string;
  hanNumeral: string;
  levelLabel: string;
  routeTitle: string;
  routeItems: string[];
  ctaLabel: string;
  noteSmall: string;
  quizTitle: string;
  quizPrompt: string;
  question: string;
  hanzi: string;
  answers: string[];
  correctIndex: number;
  explanation: string;
  sampleFoot: string;
}

export interface TutorExamDateItem {
  date: string;
  deadline: string;
}

export interface TutorMethodStep {
  hanChar: string;
  title: string;
  description: string;
}

export interface TutorLessonFlowItem {
  duration: string;
  title: string;
  description: string;
  sampleKind?: 'review' | 'new_word' | 'practice' | 'summary';
  imageUrl?: string | null;
  imageKey?: string | null;
}

export interface TutorResultRow {
  title: string;
  description: string;
}

export interface TutorAchievementItem {
  certTitle: string;
  certSubtitle: string;
  tone: 'cream' | 'aqua' | 'rose';
  imageUrl?: string | null;
  imageKey?: string | null;
  title: string;
  description: string;
  badge: string;
}

export interface TutorFeedbackNote {
  title: string;
  content: string;
  badge: string;
  tone: 'cream' | 'aqua' | 'rose';
  avatarUrl?: string | null;
  avatarKey?: string | null;
  imageUrl?: string | null;
  imageKey?: string | null;
}

export interface TutorScheduleSlot {
  time: string;
  label: string;
  tone: 'a' | 'b' | 'c' | 'd';
}

export interface TutorScheduleDay {
  dayLabel: string;
  dateLabel: string;
  offText?: string;
  slots: TutorScheduleSlot[];
}

export interface TutorScheduleLegend {
  label: string;
  tone: 'a' | 'b' | 'c' | 'd';
}

export interface TutorHowStep {
  title: string;
  description: string;
}

export interface TutorTuitionRow {
  label: string;
  value: string;
}

export interface TutorResourceExample {
  zh: string;
  meaning: string;
  note?: string;
}

export interface TutorResourceItem {
  hanText: string;
  subLabel: string;
  title: string;
  description: string;
  examples: TutorResourceExample[];
}

export interface TutorFaqItem {
  question: string;
  answer: string;
}

export interface TutorFeedbackScreenshotItem {
  imageUrl?: string | null;
  imageKey?: string | null;
  caption: string;
  tag?: string;
}

export interface TutorSectionVisibility {
  ribbon: boolean;
  about: boolean;
  subjects: boolean;
  hsk: boolean;
  exams: boolean;
  method: boolean;
  lesson: boolean;
  results: boolean;
  achievements: boolean;
  feedback: boolean;
  feedbackScreenshots: boolean;
  schedule: boolean;
  tuition: boolean;
  resources: boolean;
  faq: boolean;
  contact: boolean;
}

export type TutorSocialPlatform =
  | 'facebook'
  | 'zalo'
  | 'tiktok'
  | 'youtube'
  | 'instagram'
  | 'linkedin'
  | 'github'
  | 'threads'
  | 'website';

export interface TutorFooterSocialItem {
  platform: TutorSocialPlatform;
  label: string;
  url: string;
  handle?: string;
}

export interface TutorLandingConfig {
  visibility: TutorSectionVisibility;
  brand: {
    iconChar: string;
    name: string;
    tagline: string;
    ctaLabel: string;
    navLinks: TutorNavLinkItem[];
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2Prefix: string;
    titleHighlight: string;
    subHand: string;
    description: string;
    facts: string[];
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    stickyNote: string;
    mascotUrl: string | null;
    mascotKey: string | null;
    mascotCaption: string;
    artCaption: string;
  };
  notebook: {
    barTitle: string;
    barHint: string;
    words: TutorNotebookWord[];
    sentences: TutorNotebookSentence[];
    quizzes: TutorNotebookQuiz[];
  };
  ribbonItems: string[];
  about: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    description: string;
    checks: string[];
    noteSmall: string;
    avatarLetter: string;
    avatarUrl: string | null;
    avatarKey: string | null;
    fullName: string;
    roleSubtitle: string;
    greeting: string;
    profileRows: TutorProfileRow[];
    quote: string;
  };
  subjects: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    description: string;
    mainBadge: string;
    mainTitle: string;
    mainDescription: string;
    mainCtaLabel: string;
    hanCardChar: string;
    hanCardSub: string;
    hanCardNote: string;
    secondary: TutorSecondarySubject[];
  };
  hsk: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    description: string;
    levels: TutorHskLevelItem[];
  };
  exams: {
    eyebrow: string;
    title: string;
    description: string;
    items: TutorExamDateItem[];
    notePrefix: string;
    linkLabel: string;
    linkUrl: string;
    noteSuffix: string;
  };
  method: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    steps: TutorMethodStep[];
  };
  lesson: {
    eyebrow: string;
    title: string;
    description: string;
    items: TutorLessonFlowItem[];
  };
  results: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    checks: string[];
    boardTitle: string;
    boardBadge: string;
    rows: TutorResultRow[];
    proofTitle: string;
    proofNote: string;
    proofImageUrl: string | null;
    proofImageKey: string | null;
  };
  achievements: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    description: string;
    items: TutorAchievementItem[];
  };
  feedback: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    description: string;
    items: TutorFeedbackNote[];
  };
  feedbackScreenshots: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    description: string;
    items: TutorFeedbackScreenshotItem[];
  };
  schedule: {
    eyebrow: string;
    titlePrefix: string;
    titleHighlight: string;
    description: string;
    howSteps: TutorHowStep[];
    ctaLabel: string;
    plannerTitle: string;
    dateRange: string;
    days: TutorScheduleDay[];
    legends: TutorScheduleLegend[];
    memoTitle: string;
    memoSubtitle: string;
  };
  tuition: {
    eyebrow: string;
    titlePrefix: string;
    titleHighlight: string;
    description: string;
    rows: TutorTuitionRow[];
    ticketEyebrow: string;
    ticketTitle: string;
    ticketDescription: string;
    ticketCtaLabel: string;
  };
  resources: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    description: string;
    items: TutorResourceItem[];
  };
  faq: {
    eyebrow: string;
    title: string;
    description: string;
    items: TutorFaqItem[];
  };
  contact: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    description: string;
    endnoteZh: string;
    endnoteText: string;
    formTitle: string;
    subjectOptions: string[];
    targetOptions: string[];
    notePlaceholder: string;
    submitLabel: string;
    formHint: string;
    greetingPrefix: string;
  };
  footer: {
    showContactCard: boolean;
    kicker: string;
    authorName: string;
    authorSubtitle: string;
    phone: string;
    email: string;
    socials: TutorFooterSocialItem[];
    summary: string;
    backToTopLabel: string;
  };
}

export const DEFAULT_TUTOR_LANDING: TutorLandingConfig = {
  visibility: {
    ribbon: true,
    about: true,
    subjects: true,
    hsk: true,
    exams: true,
    method: true,
    lesson: true,
    results: true,
    achievements: true,
    feedback: true,
    feedbackScreenshots: true,
    schedule: true,
    tuition: true,
    resources: true,
    faq: true,
    contact: true,
  },
  brand: {
    iconChar: '学',
    name: 'Ngọc Linh',
    tagline: 'gia sư tiếng Trung',
    ctaLabel: 'Tư vấn học →',
    navLinks: [
      { label: 'Về cô Linh', href: '#about' },
      { label: 'Môn học', href: '#subjects' },
      { label: 'Lộ trình HSK', href: '#hsk' },
      { label: 'Thành tích', href: '#achievements' },
      { label: 'Feedback', href: '#feedback' },
      { label: 'Lịch học', href: '#schedule' },
      { label: 'Học liệu', href: '#resources' },
    ],
  },
  hero: {
    eyebrow: '✧   TIẾNG TRUNG CÙNG CÔ LINH',
    titleLine1: 'Học tiếng Trung.',
    titleLine2Prefix: 'Chinh phục ',
    titleHighlight: 'HSK.',
    subHand: 'Từng chữ nhỏ, từng mục tiêu lớn ♡',
    description:
      'Từ những chữ Hán đầu tiên đến mục tiêu chứng chỉ HSK. Cùng cô Linh xây nền tảng tiếng Trung, luyện tập theo trình độ và chuẩn bị cho kỳ thi theo lộ trình phù hợp.',
    facts: [
      'Tiếng Trung từ số 0',
      'Định hướng luyện thi HSK',
      'Tiếng Anh THCS',
    ],
    primaryCtaLabel: 'Khám phá lộ trình HSK →',
    secondaryCtaLabel: 'Trao đổi với cô',
    stickyNote: 'Mỗi ngày một chữ,\ncùng cố gắng nhé!',
    mascotUrl: '/images/landing/ngoclinh-cat-default.jpg',
    mascotKey: null,
    mascotCaption: 'Ngọc Linh\nTiếng Trung ♡',
    artCaption: 'Một trang sổ dành cho những mục tiêu mới.',
  },
  notebook: {
    barTitle: 'SỔ TAY TIẾNG TRUNG',
    barHint: 'Chạm để học thử',
    words: [
      { hanzi: '你', pinyin: 'nǐ', meaning: 'bạn' },
      { hanzi: '好', pinyin: 'hǎo', meaning: 'tốt, khỏe' },
      { hanzi: '学', pinyin: 'xué', meaning: 'học' },
      { hanzi: '习', pinyin: 'xí', meaning: 'luyện tập' },
    ],
    sentences: [
      { hanzi: '你好', sub: 'nǐ hǎo · Xin chào 🔊' },
      { hanzi: '我喜欢学习汉语。', sub: 'Mình thích học tiếng Trung 🔊' },
    ],
    quizzes: [
      {
        hanzi: '你好',
        options: ['Xin chào', 'Tạm biệt', 'Cảm ơn'],
        correctIndex: 0,
      },
      {
        hanzi: '学习',
        options: ['Du lịch', 'Học tập', 'Mua sắm'],
        correctIndex: 1,
      },
      {
        hanzi: '喜欢',
        options: ['Ghét', 'Quên', 'Thích'],
        correctIndex: 2,
      },
    ],
  },
  ribbonItems: [
    'Từ số 0',
    'Phát âm',
    'Từ vựng',
    'Chữ Hán',
    'Luyện thi HSK',
    'Luyện đề',
    'Ghi chú tiến độ',
    'Tiếng Anh THCS',
  ],
  about: {
    eyebrow: '✿   VỀ CÔ LINH',
    titleLine1: 'Không chỉ là người dạy,',
    titleHighlight: 'còn là người đồng hành.',
    description:
      'Cô hướng tới cách học dễ hiểu, có hệ thống và từng bước giúp người học biết mình cần luyện tập điều gì tiếp theo.',
    checks: [
      'Giải thích rõ ràng, học từ nền tảng.',
      'Chú trọng khả năng sử dụng ngôn ngữ và luyện tập.',
      'Lộ trình dựa vào mục tiêu của từng học viên.',
    ],
    noteSmall:
      'Họ tên lấy từ mẫu hồ sơ trước. Ảnh, chuyên môn và thông tin kinh nghiệm thực tế cần xác nhận trước khi công bố.',
    avatarLetter: 'L.',
    avatarUrl: '/images/landing/ngoclinh-cat-default.jpg',
    avatarKey: null,
    fullName: 'Trịnh Ngọc Linh',
    roleSubtitle: 'Gia sư · Tiếng Trung & Tiếng Anh',
    greeting: 'Hello & 你好!',
    profileRows: [
      { label: 'Trọng tâm', value: 'Tiếng Trung, HSK' },
      { label: 'Chương trình khác', value: 'Tiếng Anh THCS' },
      { label: 'Hồ sơ năng lực', value: 'Đang cập nhật' },
    ],
    quote:
      'Mỗi người có nhịp học riêng; quan trọng là tìm được cách học phù hợp.',
  },
  subjects: {
    eyebrow: '✎   CÁC MÔN HỌC',
    titleLine1: 'Một góc nhỏ,',
    titleHighlight: 'nhiều hành trình học.',
    description:
      'Tiếng Trung là trọng tâm của trang. Cô Linh cũng giới thiệu định hướng học tiếng Anh và tiếp nhận nhu cầu về các môn khác.',
    mainBadge: 'CHƯƠNG TRÌNH TRỌNG TÂM',
    mainTitle: 'Tiếng Trung\n& luyện thi HSK',
    mainDescription:
      'Học nền tảng, xây vốn từ, ngữ pháp và luyện các kỹ năng theo mục tiêu kỳ thi.',
    mainCtaLabel: 'Xem các cấp độ HSK →',
    hanCardChar: '学',
    hanCardSub: 'Learn every day',
    hanCardNote: 'Học một điều mới mỗi ngày.',
    secondary: [
      {
        symbol: 'Aa',
        title: 'Tiếng Anh THCS',
        description: 'Ôn tập ngữ pháp, từ vựng và kiến thức trên lớp.',
        actionLabel: 'Tư vấn lớp tiếng Anh →',
      },
      {
        symbol: '＋',
        title: 'Môn học khác',
        description: 'Chia sẻ nhu cầu để cô xác nhận khả năng hỗ trợ.',
        actionLabel: 'Trao đổi thêm →',
      },
    ],
  },
  hsk: {
    eyebrow: '✧   LỘ TRÌNH HSK',
    titleLine1: 'Chọn mục tiêu',
    titleHighlight: 'của bạn.',
    description:
      'Chọn nhóm cấp độ để xem định hướng ôn luyện và thử một bài tập mẫu. Cấp độ học, nội dung và lịch học thực tế sẽ được thống nhất khi tư vấn.',
    levels: [
      {
        key: 'beginner',
        tabTitle: 'HSK 1–2',
        tabSubtitle: 'Khởi đầu & nền tảng',
        hanNumeral: '一',
        levelLabel: 'HSK 1–2 · NỀN TẢNG',
        routeTitle: 'Bắt đầu vững vàng từ những điều cơ bản.',
        routeItems: [
          'Làm quen với Pinyin, thanh điệu và chữ Hán.',
          'Xây dựng từ vựng, mẫu câu thường gặp.',
          'Luyện nhận diện từ, nghe và đọc câu đơn giản.',
          'Ôn tập bằng bài luyện theo mục tiêu học.',
        ],
        ctaLabel: 'Tư vấn mục tiêu HSK 1–2 →',
        noteSmall:
          'Đây là nhóm mục tiêu tư vấn, không phải danh mục lớp đang mở.',
        quizTitle: 'BÀI TẬP TIẾNG TRUNG MINH HỌA',
        quizPrompt: "Let's try! ✎",
        question: 'Chọn nghĩa đúng của từ sau.',
        hanzi: '学习',
        answers: ['Học tập', 'Du lịch', 'Mua sắm'],
        correctIndex: 0,
        explanation: '学习 (xuéxí) có nghĩa là học tập.',
        sampleFoot: 'Bài luyện tự tạo, không phải đề thi HSK chính thức.',
      },
      {
        key: 'middle',
        tabTitle: 'HSK 3–4',
        tabSubtitle: 'Củng cố & phát triển',
        hanNumeral: '二',
        levelLabel: 'HSK 3–4 · PHÁT TRIỂN',
        routeTitle: 'Mở rộng kiến thức và khả năng sử dụng tiếng Trung.',
        routeItems: [
          'Củng cố từ vựng và các mẫu câu đã học.',
          'Mở rộng chủ đề giao tiếp và luyện đọc đoạn văn.',
          'Luyện nghe hiểu, sử dụng ngữ pháp trong tình huống.',
          'Làm bài luyện phù hợp và sửa lỗi theo mục tiêu.',
        ],
        ctaLabel: 'Tư vấn mục tiêu HSK 3–4 →',
        noteSmall:
          'Đây là nhóm mục tiêu tư vấn, không phải danh mục lớp đang mở.',
        quizTitle: 'BÀI TẬP TIẾNG TRUNG MINH HỌA',
        quizPrompt: "Let's try! ✎",
        question: 'Chọn từ thích hợp vào chỗ trống.',
        hanzi: '因为下雨，___ 我没出去。',
        answers: ['但是', '所以', '或者'],
        correctIndex: 1,
        explanation:
          '因为…所以… diễn tả quan hệ nguyên nhân – kết quả: Vì trời mưa nên tôi không ra ngoài.',
        sampleFoot: 'Bài luyện tự tạo, không phải đề thi HSK chính thức.',
      },
      {
        key: 'advanced',
        tabTitle: 'HSK 5–6',
        tabSubtitle: 'Tư vấn mục tiêu nâng cao',
        hanNumeral: '三',
        levelLabel: 'HSK 5–6 · MỤC TIÊU NÂNG CAO',
        routeTitle: 'Xác định mục tiêu để tư vấn ôn luyện nâng cao.',
        routeItems: [
          'Trao đổi về nền tảng và cấp độ đã đạt được.',
          'Xác định điểm còn yếu và thời gian dự kiến ôn thi.',
          'Xem xét các nội dung đọc hiểu, nghe và diễn đạt phức tạp hơn.',
          'Thống nhất khả năng hỗ trợ và lộ trình cụ thể.',
        ],
        ctaLabel: 'Tư vấn mục tiêu HSK 5–6 →',
        noteSmall:
          'Đây là nhóm mục tiêu tư vấn, không phải danh mục lớp đang mở.',
        quizTitle: 'BÀI TẬP TIẾNG TRUNG MINH HỌA',
        quizPrompt: "Let's try! ✎",
        question: 'Chọn nghĩa phù hợp nhất của thành ngữ.',
        hanzi: '坚持不懈',
        answers: [
          'Bỏ cuộc khi gặp khó',
          'Thay đổi liên tục',
          'Kiên trì không bỏ cuộc',
        ],
        correctIndex: 2,
        explanation:
          '坚持不懈 nghĩa là kiên trì, không nản lòng và không bỏ cuộc.',
        sampleFoot: 'Bài luyện tự tạo, không phải đề thi HSK chính thức.',
      },
    ],
  },
  exams: {
    eyebrow: 'Lịch thi',
    title: 'Lịch thi HSK 2027',
    description:
      'Các đợt HSK 1–6. Hạn dưới đây là hạn đăng ký thi trên máy; thi giấy đóng sớm hơn.',
    items: [
      { date: '09/01', deadline: 'Hạn: 30/12/2026' },
      { date: '14/03', deadline: 'Hạn: 04/03' },
      { date: '10/04', deadline: 'Hạn: 31/03' },
      { date: '16/05', deadline: 'Hạn: 06/05' },
      { date: '26/06', deadline: 'Hạn: 16/06' },
      { date: '18/07', deadline: 'Hạn: 08/07' },
      { date: '21/08', deadline: 'Hạn: 11/08' },
      { date: '12/09', deadline: 'Hạn: 02/09' },
      { date: '16/10', deadline: 'Hạn: 06/10' },
      { date: '07/11', deadline: 'Hạn: 28/10' },
      { date: '11/12', deadline: 'Hạn: 01/12' },
    ],
    notePrefix:
      'Tra cứu ngày 28/12/2026. Không phải điểm thi nào cũng tổ chức đủ các đợt. Hãy kiểm tra tại ',
    linkLabel: 'chinesetest.cn',
    linkUrl: 'https://www.chinesetest.cn/test-dates',
    noteSuffix: ' trước khi đăng ký.',
  },
  method: {
    eyebrow: '♡   PHƯƠNG PHÁP HỌC',
    titleLine1: 'Học có mục tiêu,',
    titleLine2: 'tiến bộ có căn cứ.',
    description:
      'Không chỉ học thuộc từ vựng. Mỗi giai đoạn có mục tiêu và phần kiến thức cần củng cố.',
    steps: [
      {
        hanChar: '问',
        title: 'Khảo sát trình độ',
        description: 'Trao đổi mục tiêu, thời gian và kiến thức hiện tại.',
      },
      {
        hanChar: '划',
        title: 'Xây lộ trình',
        description: 'Thống nhất nội dung, tốc độ học và mục tiêu từng giai đoạn.',
      },
      {
        hanChar: '练',
        title: 'Học & luyện tập',
        description: 'Học từ vựng, ngữ pháp, nghe đọc và sửa những lỗi thường gặp.',
      },
      {
        hanChar: '评',
        title: 'Đánh giá lại',
        description: 'Ghi nhận kết quả bài luyện và điều chỉnh kế hoạch học.',
      },
    ],
  },
  lesson: {
    eyebrow: 'Buổi học',
    title: 'Một buổi học diễn ra thế nào?',
    description: 'Khung gợi ý cho buổi 90 phút, điều chỉnh theo từng học viên.',
    items: [
      {
        duration: '15 phút',
        title: 'Ôn bài cũ',
        description: 'Kiểm tra từ vựng, sửa bài về nhà.',
        sampleKind: 'review',
        imageUrl: null,
        imageKey: null,
      },
      {
        duration: '30 phút',
        title: 'Học nội dung mới',
        description: 'Từ mới, chữ Hán và điểm ngữ pháp.',
        sampleKind: 'new_word',
        imageUrl: null,
        imageKey: null,
      },
      {
        duration: '30 phút',
        title: 'Luyện tập',
        description: 'Nghe, nói, đọc, viết theo mục tiêu.',
        sampleKind: 'practice',
        imageUrl: null,
        imageKey: null,
      },
      {
        duration: '15 phút',
        title: 'Tổng kết',
        description: 'Ghi chú tiến độ và giao bài.',
        sampleKind: 'summary',
        imageUrl: null,
        imageKey: null,
      },
    ],
  },
  results: {
    eyebrow: '✦   KẾT QUẢ HỌC VIÊN',
    titleLine1: 'Tiến bộ được ghi lại',
    titleLine2: 'qua từng giai đoạn.',
    description:
      'Hồ sơ tiến độ có thể thể hiện điểm bắt đầu, mục tiêu đã thống nhất, những phần kiến thức đã cải thiện và kết quả thi khi có minh chứng.',
    checks: [
      'Theo dõi nội dung từng buổi học.',
      'So sánh kết quả luyện tập theo thời gian.',
      'Lưu kết quả thực tế và minh chứng phù hợp.',
    ],
    boardTitle: 'Hồ sơ hành trình học HSK',
    boardBadge: 'Mẫu trình bày',
    rows: [
      {
        title: 'Điểm bắt đầu',
        description: 'Trình độ đầu vào và mục tiêu đăng ký.',
      },
      {
        title: 'Quá trình học',
        description: 'Ghi chú nội dung, bài luyện và những điểm cần cải thiện.',
      },
      {
        title: 'Kết quả cuối giai đoạn',
        description: 'Kết quả bài đánh giá hoặc kỳ thi có đối chiếu.',
      },
    ],
    proofTitle: 'Vị trí chứng nhận / kết quả thi của học viên',
    proofNote: 'Chưa có dữ liệu thực tế',
    proofImageUrl: null,
    proofImageKey: null,
  },
  achievements: {
    eyebrow: '★   THÀNH TÍCH VÀ HỒ SƠ NĂNG LỰC',
    titleLine1: 'Những cột mốc',
    titleHighlight: 'đáng ghi nhớ.',
    description:
      'Không gian dành cho chứng chỉ, quá trình học tập và thành tích giảng dạy thực tế của cô Linh.',
    items: [
      {
        certTitle: 'HSK / HSKK',
        certSubtitle: 'Ảnh chứng chỉ',
        tone: 'cream',
        title: 'Chứng chỉ tiếng Trung',
        description:
          'Bổ sung cấp độ, điểm số, ngày thi và ảnh chứng chỉ khi có thông tin xác thực.',
        badge: 'Chờ cập nhật',
      },
      {
        certTitle: 'Education',
        certSubtitle: 'Hồ sơ học tập',
        tone: 'aqua',
        title: 'Học vấn & chuyên môn',
        description:
          'Bổ sung trường, chuyên ngành, bằng cấp và các khóa đào tạo liên quan.',
        badge: 'Chờ cập nhật',
      },
      {
        certTitle: 'Teaching',
        certSubtitle: 'Minh chứng giảng dạy',
        tone: 'rose',
        title: 'Kinh nghiệm giảng dạy',
        description:
          'Bổ sung số năm, đối tượng giảng dạy và những cột mốc thực tế.',
        badge: 'Chờ cập nhật',
      },
    ],
  },
  feedback: {
    eyebrow: '♡   FEEDBACK',
    titleLine1: 'Góc nhỏ của',
    titleHighlight: 'những lời nhắn thật.',
    description:
      'Một vài chia sẻ từ các bạn học viên và phụ huynh đã đồng hành cùng cô Linh trong suốt thời gian học tập.',
    items: [
      {
        title: 'Minh Anh · Đỗ HSK 3',
        content:
          'Trước đây mình rất ngại nhớ chữ Hán, nhưng cô Linh hướng dẫn tách bộ thủ và ôn từ vựng theo ngữ cảnh nên sau 3 tháng mình đã tự tin thi đạt HSK 3 với 268/300 điểm.',
        badge: 'HSK 3 · 268/300',
        tone: 'cream',
        avatarUrl: '/images/landing/student-avatar-1.jpg',
        avatarKey: null,
      },
      {
        title: 'Hoàng Nam · Từ số 0',
        content:
          'Cô sửa phát âm và thanh điệu rất kỹ, buổi nào cũng có phần luyện phản xạ nghe nói. Giờ mình đã nắm chắc Pinyin và đọc hiểu được các đoạn hội thoại cơ bản.',
        badge: 'Tiếng Trung nền tảng',
        tone: 'aqua',
        avatarUrl: '/images/landing/student-avatar-2.jpg',
        avatarKey: null,
      },
      {
        title: 'Chị Thu Hà · Phụ huynh lớp 7',
        content:
          'Bé nhà mình học Tiếng Anh THCS với cô tiến bộ rõ rệt, nắm chắc ngữ pháp trên lớp và điểm kiểm tra giữa kỳ tăng từ 6.5 lên 8.75.',
        badge: 'Phụ huynh hài lòng',
        tone: 'rose',
        avatarUrl: '/images/landing/student-avatar-3.jpg',
        avatarKey: null,
      },
    ],
  },
  feedbackScreenshots: {
    eyebrow: '✦   THÀNH QUẢ ĐỒNG HÀNH',
    titleLine1: 'Khoảnh khắc vỡ òa',
    titleHighlight: 'sau mỗi kỳ thi.',
    description:
      'Những tin nhắn báo điểm HSK, lời cảm ơn và niềm vui tiến bộ được lưu lại như kỷ niệm nhỏ trên hành trình học tập.',
    items: [
      {
        imageUrl: '/images/landing/feedback-shot-1.webp',
        imageKey: null,
        caption: 'Học viên báo tin đỗ HSK 3 sau khóa luyện đề cấp tốc.',
        tag: 'HSK 3 · Zalo',
      },
      {
        imageUrl: '/images/landing/feedback-shot-2.jpg',
        imageKey: null,
        caption: 'Phụ huynh phản hồi về sự tiến bộ môn Tiếng Anh THCS.',
        tag: 'Phụ huynh · Tin nhắn',
      },
      {
        imageUrl: null,
        imageKey: null,
        caption: 'Học viên lớp từ số 0 chia sẻ cảm nhận sau tháng đầu tiên.',
        tag: 'Lớp cơ bản',
      },
    ],
  },
  schedule: {
    eyebrow: 'Lịch học',
    titlePrefix: 'Lịch học trong tuần, ',
    titleHighlight: 'chọn giờ hợp bạn.',
    description:
      'Lịch minh họa, chưa phải lịch thật. Liên hệ cô để xác nhận khung giờ.',
    howSteps: [
      {
        title: 'Chọn khung giờ',
        description: 'Xem buổi phù hợp với thời gian của bạn.',
      },
      {
        title: 'Trao đổi với cô',
        description: 'Cho cô biết trình độ và mục tiêu học.',
      },
      {
        title: 'Xác nhận lịch học',
        description: 'Thống nhất giờ học trước khi bắt đầu.',
      },
    ],
    ctaLabel: 'Hỏi về lịch học',
    plannerTitle: 'Tuần này',
    dateRange: '28/12/2026 – 03/01/2027',
    days: [
      {
        dayLabel: 'T2',
        dateLabel: '28/12',
        slots: [{ time: '19:00–20:30', label: 'HSK 1–2', tone: 'a' }],
      },
      {
        dayLabel: 'T3',
        dateLabel: '29/12',
        slots: [
          { time: '15:00–16:30', label: 'Anh THCS', tone: 'd' },
          { time: '19:00–20:30', label: 'HSK 3–4', tone: 'b' },
        ],
      },
      {
        dayLabel: 'T4',
        dateLabel: '30/12',
        slots: [{ time: '19:00–20:30', label: 'HSK 1–2', tone: 'a' }],
      },
      {
        dayLabel: 'T5',
        dateLabel: '31/12',
        slots: [
          { time: '15:00–16:30', label: 'Anh THCS', tone: 'd' },
          { time: '19:00–20:30', label: 'HSK 3–4', tone: 'b' },
        ],
      },
      {
        dayLabel: 'T6',
        dateLabel: '01/01',
        offText: 'Nghỉ lễ',
        slots: [],
      },
      {
        dayLabel: 'T7',
        dateLabel: '02/01',
        slots: [
          { time: '8:00–9:30', label: 'HSK 1–2', tone: 'a' },
          { time: '15:00–16:30', label: 'HSK 5–6', tone: 'c' },
        ],
      },
      {
        dayLabel: 'CN',
        dateLabel: '03/01',
        slots: [{ time: '8:00–9:30', label: 'HSK 3–4', tone: 'b' }],
      },
    ],
    legends: [
      { label: 'HSK 1–2', tone: 'a' },
      { label: 'HSK 3–4', tone: 'b' },
      { label: 'HSK 5–6', tone: 'c' },
      { label: 'Anh THCS', tone: 'd' },
    ],
    memoTitle: 'Tuần mẫu ♡',
    memoSubtitle: '9 buổi trên lịch',
  },
  tuition: {
    eyebrow: '✧   THÔNG TIN LỚP HỌC',
    titlePrefix: 'Học phí và ',
    titleHighlight: 'thông tin lớp.',
    description:
      'Cùng xác định chương trình và mục tiêu phù hợp trước khi bắt đầu.',
    rows: [
      {
        label: 'Môn học',
        value: 'Tiếng Trung / HSK, Tiếng Anh THCS; nhu cầu khác trao đổi thêm.',
      },
      {
        label: 'Mục tiêu',
        value: 'Từ nền tảng hoặc ôn luyện theo cấp độ mục tiêu.',
      },
      { label: 'Hình thức', value: 'Xác nhận khi tư vấn.' },
      {
        label: 'Lịch & học phí',
        value: 'Thống nhất trực tiếp theo chương trình và nhu cầu.',
      },
      {
        label: 'Theo dõi',
        value: 'Ghi nhận nội dung buổi học và ghi chú tiến độ.',
      },
    ],
    ticketEyebrow: 'Phiếu tư vấn lớp học',
    ticketTitle: 'Học theo mục tiêu của bạn.',
    ticketDescription:
      'Trao đổi trình độ, cấp độ HSK mong muốn và thời gian học để có thông tin phù hợp.',
    ticketCtaLabel: 'Hỏi về lịch và học phí →',
  },
  resources: {
    eyebrow: '✎   GÓC HỌC LIỆU',
    titleLine1: 'Học thêm một chút',
    titleHighlight: 'mỗi ngày.',
    description:
      'Vài ví dụ học tiếng Trung để bạn bắt đầu làm quen ngay trên trang.',
    items: [
      {
        hanText: '你 好',
        subLabel: 'Vocabulary cards',
        title: 'Từ vựng theo chủ đề',
        description:
          'Làm quen với những từ dùng trong giao tiếp thường ngày.',
        examples: [
          { zh: '你好', meaning: 'xin chào' },
          { zh: '谢谢', meaning: 'cảm ơn' },
          { zh: '再见', meaning: 'tạm biệt' },
        ],
      },
      {
        hanText: '我 是',
        subLabel: 'Grammar notes',
        title: 'Ngữ pháp dễ hiểu',
        description:
          'Quan sát mẫu câu, từ vị trí của các thành phần đến ý nghĩa.',
        examples: [
          {
            zh: '我是学生。',
            meaning: 'Tôi là học sinh.',
            note: 'Chủ ngữ + 是 + danh từ',
          },
        ],
      },
      {
        hanText: '学 习',
        subLabel: 'Writing practice',
        title: 'Ghi nhớ chữ Hán',
        description:
          'Luyện nhận diện mặt chữ kết hợp với nghĩa để ghi nhớ lâu hơn.',
        examples: [
          { zh: '学', meaning: 'học' },
          { zh: '习', meaning: 'luyện tập' },
          { zh: '学习', meaning: 'học tập' },
        ],
      },
    ],
  },
  faq: {
    eyebrow: '?   HỎI ĐÁP',
    title: 'Những điều thường được hỏi.',
    description: 'Thông tin cần biết trước khi bắt đầu học cùng cô.',
    items: [
      {
        question: 'Chưa học tiếng Trung bao giờ thì bắt đầu thế nào?',
        answer:
          'Có thể bắt đầu từ phát âm, Pinyin, chữ Hán và mẫu câu cơ bản, sau đó chọn mục tiêu học phù hợp.',
      },
      {
        question: 'HSK là gì?',
        answer:
          'HSK là kỳ thi đánh giá năng lực tiếng Trung dành cho người học không sử dụng tiếng Trung như tiếng mẹ đẻ. Bạn có thể kiểm tra thông tin cấp độ và phiên bản kỳ thi trên chinesetest.cn.',
      },
      {
        question: 'Có thể đăng ký luyện HSK 5–6 không?',
        answer:
          'Bạn có thể gửi mục tiêu cần ôn để cô xác nhận khả năng hỗ trợ và thống nhất lộ trình cụ thể.',
      },
      {
        question: 'Cô còn hỗ trợ học môn gì ngoài tiếng Trung?',
        answer:
          'Trang giới thiệu tiếng Anh THCS là chương trình bổ sung. Với môn khác, cần trao đổi và xác nhận trước khi đăng ký.',
      },
      {
        question: 'Học phí và lịch học như thế nào?',
        answer:
          'Học phí, lịch và hình thức học cần được cô xác nhận trực tiếp sau khi tìm hiểu nhu cầu của học viên.',
      },
    ],
  },
  contact: {
    eyebrow: '💌   BẮT ĐẦU HỌC',
    titleLine1: 'Hẹn gặp bạn',
    titleHighlight: 'ở trang sổ mới.',
    description:
      'Chia sẻ mục tiêu học tiếng Trung, cấp độ HSK bạn đang hướng tới hoặc môn học cần hỗ trợ để bắt đầu trao đổi với cô Linh.',
    endnoteZh: '加油！',
    endnoteText: 'Cố lên nhé ♡',
    formTitle: 'Đăng ký tư vấn học tập',
    subjectOptions: ['Tiếng Trung / HSK', 'Tiếng Anh THCS', 'Môn học khác'],
    targetOptions: [
      'Tiếng Trung từ số 0',
      'HSK 1–2',
      'HSK 3–4',
      'HSK 5–6',
      'Mục tiêu khác',
    ],
    notePlaceholder:
      'Ví dụ: Em mới học tiếng Trung, muốn tìm hiểu lộ trình HSK...',
    submitLabel: 'Tạo lời nhắn tư vấn →',
    formHint: 'Bản giao diện tạo lời nhắn để sao chép, chưa gửi đến cô Linh.',
    greetingPrefix: 'Chào cô Linh!',
  },
  footer: {
    showContactCard: true,
    kicker: 'LIÊN HỆ & MẠNG XÃ HỘI',
    authorName: 'Cô Ngọc Linh',
    authorSubtitle: 'Gia sư Tiếng Trung · Luyện thi HSK & Tiếng Anh THCS',
    phone: '0900 000 000',
    email: 'ngoclinh.tutor@gmail.com',
    socials: [
      {
        platform: 'facebook',
        label: 'Facebook',
        url: 'https://facebook.com',
        handle: 'fb.com/ngoclinh.tutor',
      },
      {
        platform: 'zalo',
        label: 'Zalo',
        url: 'https://zalo.me',
        handle: 'Chat qua Zalo',
      },
      {
        platform: 'tiktok',
        label: 'TikTok',
        url: 'https://tiktok.com',
        handle: '@ngoclinh.chinese',
      },
    ],
    summary: 'Tiếng Trung · HSK · Tiếng Anh',
    backToTopLabel: 'Về đầu trang ↑',
  },
};

export function mergeTutorLandingConfig(
  raw?: Partial<TutorLandingConfig> | Record<string, unknown> | null,
): TutorLandingConfig {
  const src = (raw ?? {}) as Partial<TutorLandingConfig>;
  return {
    visibility: { ...DEFAULT_TUTOR_LANDING.visibility, ...src.visibility },
    brand: {
      ...DEFAULT_TUTOR_LANDING.brand,
      ...src.brand,
      navLinks: src.brand?.navLinks?.length
        ? src.brand.navLinks
        : DEFAULT_TUTOR_LANDING.brand.navLinks,
    },
    hero: {
      ...DEFAULT_TUTOR_LANDING.hero,
      ...src.hero,
      facts: src.hero?.facts ?? DEFAULT_TUTOR_LANDING.hero.facts,
    },
    notebook: {
      ...DEFAULT_TUTOR_LANDING.notebook,
      ...src.notebook,
      words: src.notebook?.words ?? DEFAULT_TUTOR_LANDING.notebook.words,
      sentences:
        src.notebook?.sentences ?? DEFAULT_TUTOR_LANDING.notebook.sentences,
      quizzes: src.notebook?.quizzes ?? DEFAULT_TUTOR_LANDING.notebook.quizzes,
    },
    ribbonItems: src.ribbonItems ?? DEFAULT_TUTOR_LANDING.ribbonItems,
    about: {
      ...DEFAULT_TUTOR_LANDING.about,
      ...src.about,
      checks: src.about?.checks ?? DEFAULT_TUTOR_LANDING.about.checks,
      profileRows:
        src.about?.profileRows ?? DEFAULT_TUTOR_LANDING.about.profileRows,
    },
    subjects: {
      ...DEFAULT_TUTOR_LANDING.subjects,
      ...src.subjects,
      secondary:
        src.subjects?.secondary ?? DEFAULT_TUTOR_LANDING.subjects.secondary,
    },
    hsk: {
      ...DEFAULT_TUTOR_LANDING.hsk,
      ...src.hsk,
      levels: src.hsk?.levels ?? DEFAULT_TUTOR_LANDING.hsk.levels,
    },
    exams: {
      ...DEFAULT_TUTOR_LANDING.exams,
      ...src.exams,
      items: src.exams?.items ?? DEFAULT_TUTOR_LANDING.exams.items,
    },
    method: {
      ...DEFAULT_TUTOR_LANDING.method,
      ...src.method,
      steps: src.method?.steps ?? DEFAULT_TUTOR_LANDING.method.steps,
    },
    lesson: {
      ...DEFAULT_TUTOR_LANDING.lesson,
      ...src.lesson,
      items: src.lesson?.items ?? DEFAULT_TUTOR_LANDING.lesson.items,
    },
    results: {
      ...DEFAULT_TUTOR_LANDING.results,
      ...src.results,
      checks: src.results?.checks ?? DEFAULT_TUTOR_LANDING.results.checks,
      rows: src.results?.rows ?? DEFAULT_TUTOR_LANDING.results.rows,
    },
    achievements: {
      ...DEFAULT_TUTOR_LANDING.achievements,
      ...src.achievements,
      items:
        src.achievements?.items ?? DEFAULT_TUTOR_LANDING.achievements.items,
    },
    feedback: {
      ...DEFAULT_TUTOR_LANDING.feedback,
      ...src.feedback,
      items: src.feedback?.items ?? DEFAULT_TUTOR_LANDING.feedback.items,
    },
    feedbackScreenshots: {
      ...DEFAULT_TUTOR_LANDING.feedbackScreenshots,
      ...src.feedbackScreenshots,
      items:
        src.feedbackScreenshots?.items ??
        DEFAULT_TUTOR_LANDING.feedbackScreenshots.items,
    },
    schedule: {
      ...DEFAULT_TUTOR_LANDING.schedule,
      ...src.schedule,
      howSteps:
        src.schedule?.howSteps ?? DEFAULT_TUTOR_LANDING.schedule.howSteps,
      days: src.schedule?.days ?? DEFAULT_TUTOR_LANDING.schedule.days,
      legends: src.schedule?.legends ?? DEFAULT_TUTOR_LANDING.schedule.legends,
    },
    tuition: {
      ...DEFAULT_TUTOR_LANDING.tuition,
      ...src.tuition,
      rows: src.tuition?.rows ?? DEFAULT_TUTOR_LANDING.tuition.rows,
    },
    resources: {
      ...DEFAULT_TUTOR_LANDING.resources,
      ...src.resources,
      items: src.resources?.items ?? DEFAULT_TUTOR_LANDING.resources.items,
    },
    faq: {
      ...DEFAULT_TUTOR_LANDING.faq,
      ...src.faq,
      items: src.faq?.items ?? DEFAULT_TUTOR_LANDING.faq.items,
    },
    contact: {
      ...DEFAULT_TUTOR_LANDING.contact,
      ...src.contact,
      subjectOptions:
        src.contact?.subjectOptions ??
        DEFAULT_TUTOR_LANDING.contact.subjectOptions,
      targetOptions:
        src.contact?.targetOptions ??
        DEFAULT_TUTOR_LANDING.contact.targetOptions,
    },
    footer: {
      ...DEFAULT_TUTOR_LANDING.footer,
      ...src.footer,
      socials: src.footer?.socials ?? DEFAULT_TUTOR_LANDING.footer.socials,
    },
  };
}
