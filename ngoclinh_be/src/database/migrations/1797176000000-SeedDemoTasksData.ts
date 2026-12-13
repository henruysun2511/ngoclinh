import { createHash, randomUUID } from 'crypto';
import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedDemoTasksData1797176000000 implements MigrationInterface {
  name = 'SeedDemoTasksData1797176000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const tutorRows = (await queryRunner.query(
      `SELECT id FROM users WHERE role = 'tutor' AND is_active = true ORDER BY CASE WHEN username = 'nlinh1210' THEN 0 ELSE 1 END, created_at ASC LIMIT 1`,
    )) as { id: string }[];

    if (!tutorRows.length) return;
    const tutorId = tutorRows[0].id;

    const existing = (await queryRunner.query(
      `SELECT COUNT(*)::int AS cnt FROM tasks WHERE user_id = $1 AND deleted_at IS NULL`,
      [tutorId],
    )) as { cnt: number }[];

    if ((existing[0]?.cnt ?? 0) > 0) return;

    const studentRows = (await queryRunner.query(
      `SELECT id, full_name FROM students WHERE user_id = $1 ORDER BY created_at ASC LIMIT 5`,
      [tutorId],
    )) as { id: string; full_name: string }[];

    const s0 = studentRows[0]?.id ?? null;
    const s1 = studentRows[1]?.id ?? null;
    const s2 = studentRows[2]?.id ?? null;

    const fmtYmd = (offsetDays: number) => {
      const d = new Date();
      d.setDate(d.getDate() + offsetDays);
      return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
    };

    const yesterday = fmtYmd(-1);
    const twoDaysAgo = fmtYmd(-2);
    const today = fmtYmd(0);
    const tomorrow = fmtYmd(1);
    const inThreeDays = fmtYmd(3);
    const inFiveDays = fmtYmd(5);

    const demoTasks = [
      {
        title: 'Chấm bài kiểm tra giữa kỳ môn Toán',
        description:
          'Kiểm tra phần phương trình bậc hai và ghi nhận lỗi sai thường gặp để ôn tập buổi tới.',
        status: 'TODO',
        priority: 'URGENT',
        category: 'TEACHING',
        due_kind: 'DATETIME',
        due_date: yesterday,
        due_at: `${yesterday}T18:00:00+07:00`,
        student_id: s0,
        checklist: [
          { content: 'Chấm phần trắc nghiệm', is_done: true },
          { content: 'Chấm phần tự luận câu 4-5', is_done: false },
          { content: 'Gửi nhận xét cho phụ huynh', is_done: false },
        ],
      },
      {
        title: 'Nhắc phụ huynh thanh toán học phí tháng trước',
        description:
          'Gửi lại phiếu học phí đã chốt qua Zalo kèm số tài khoản ngân hàng.',
        status: 'TODO',
        priority: 'HIGH',
        category: 'TUITION',
        due_kind: 'DATE',
        due_date: twoDaysAgo,
        due_at: `${twoDaysAgo}T23:59:59+07:00`,
        student_id: s1,
        checklist: [
          { content: 'Xuất ảnh phiếu học phí', is_done: true },
          { content: 'Nhắn tin nhắc phụ huynh', is_done: false },
        ],
      },
      {
        title: 'Soạn đề ôn tập Tiếng Anh Unit 6',
        description:
          'Chuẩn bị 20 câu thì hiện tại hoàn thành và bài đọc hiểu ngắn.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        category: 'TEACHING',
        due_kind: 'DATETIME',
        due_date: today,
        due_at: `${today}T21:00:00+07:00`,
        student_id: s2,
        checklist: [
          { content: 'Tổng hợp từ vựng Unit 6', is_done: true },
          { content: 'Soạn 20 câu ngữ pháp', is_done: true },
          { content: 'In 2 bản mang theo', is_done: false },
        ],
      },
      {
        title: 'Cập nhật sổ theo dõi tiến độ tuần này',
        description:
          'Điền đánh giá mức độ tiếp thu của từng bạn sau 2 tuần học.',
        status: 'TODO',
        priority: 'MEDIUM',
        category: 'TEACHING',
        due_kind: 'DATE',
        due_date: today,
        due_at: `${today}T23:59:59+07:00`,
        student_id: null,
        checklist: [],
      },
      {
        title: 'Chuẩn bị tài liệu luyện đề vào 10',
        description:
          'Chọn 3 đề thi thử mới nhất của sở để luyện tập trong 2 tuần tới.',
        status: 'TODO',
        priority: 'MEDIUM',
        category: 'LEARNING',
        due_kind: 'DATETIME',
        due_date: tomorrow,
        due_at: `${tomorrow}T19:30:00+07:00`,
        student_id: s0,
        checklist: [
          { content: 'Tải đề thi thử 2025-2026', is_done: false },
          { content: 'Soạn đáp án chi tiết', is_done: false },
        ],
      },
      {
        title: 'Đối chiếu lịch dạy bù tuần tới',
        description:
          'Thống nhất khung giờ học bù tối thứ 5 với phụ huynh.',
        status: 'IN_PROGRESS',
        priority: 'LOW',
        category: 'OTHER',
        due_kind: 'DATE',
        due_date: inThreeDays,
        due_at: `${inThreeDays}T23:59:59+07:00`,
        student_id: s1,
        checklist: [],
      },
      {
        title: 'Sắp xếp lại thư mục giáo án lớp 7 & 8',
        description:
          'Phân loại tài liệu theo chuyên đề để tìm nhanh khi dạy online.',
        status: 'PAUSED',
        priority: 'LOW',
        category: 'PERSONAL',
        due_kind: 'NONE',
        due_date: null,
        due_at: null,
        student_id: null,
        checklist: [
          { content: 'Tạo thư mục Đại số 7', is_done: true },
          { content: 'Tạo thư mục Hình học 8', is_done: false },
        ],
      },
      {
        title: 'Gửi bảng tổng kết học phí tháng 11',
        description: 'Đã chốt và gửi đầy đủ cho các phụ huynh.',
        status: 'DONE',
        priority: 'HIGH',
        category: 'TUITION',
        due_kind: 'DATE',
        due_date: inFiveDays,
        due_at: `${inFiveDays}T23:59:59+07:00`,
        student_id: s0,
        checklist: [
          { content: 'Kiểm tra số buổi đã dạy', is_done: true },
          { content: 'Chốt bảng học phí', is_done: true },
        ],
      },
    ];

    for (const item of demoTasks) {
      const reqKey = randomUUID();
      const hash = createHash('sha256')
        .update(`${tutorId}:${item.title}:${reqKey}`)
        .digest('hex');

      const inserted = (await queryRunner.query(
        `INSERT INTO tasks (
          user_id, title, description, status, priority, category,
          due_kind, due_date, due_at, student_id, source, completed_at,
          request_key, creation_hash
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'MANUAL',$11,$12,$13)
        RETURNING id`,
        [
          tutorId,
          item.title,
          item.description,
          item.status,
          item.priority,
          item.category,
          item.due_kind,
          item.due_date,
          item.due_at,
          item.student_id,
          item.status === 'DONE' ? new Date() : null,
          reqKey,
          hash,
        ],
      )) as { id: string }[];

      const taskId = inserted[0].id;
      for (let i = 0; i < item.checklist.length; i++) {
        const chk = item.checklist[i];
        await queryRunner.query(
          `INSERT INTO task_checklist_items (task_id, content, position, is_done, completed_at)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            taskId,
            chk.content,
            i,
            chk.is_done,
            chk.is_done ? new Date() : null,
          ],
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM tasks WHERE source = 'MANUAL' AND title IN (
        'Chấm bài kiểm tra giữa kỳ môn Toán',
        'Nhắc phụ huynh thanh toán học phí tháng trước',
        'Soạn đề ôn tập Tiếng Anh Unit 6',
        'Cập nhật sổ theo dõi tiến độ tuần này',
        'Chuẩn bị tài liệu luyện đề vào 10',
        'Đối chiếu lịch dạy bù tuần tới',
        'Sắp xếp lại thư mục giáo án lớp 7 & 8',
        'Gửi bảng tổng kết học phí tháng 11'
      )`,
    );
  }
}
