import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedDemoBusinessData1797168000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const tutorRows = (await queryRunner.query(
      `SELECT id, full_name FROM users WHERE role = 'tutor' AND is_active = true ORDER BY CASE WHEN username = 'nlinh1210' THEN 0 ELSE 1 END, created_at ASC LIMIT 1`,
    )) as { id: string; full_name: string }[];

    if (!tutorRows.length) {
      return;
    }

    const tutorId = tutorRows[0].id;
    const tutorName = tutorRows[0].full_name || 'Cô Ngọc Linh';

    const existingStudents = (await queryRunner.query(
      `SELECT COUNT(*)::int AS cnt FROM students WHERE user_id = $1 AND full_name = 'Nguyễn Minh Anh'`,
      [tutorId],
    )) as { cnt: number }[];

    if (existingStudents[0]?.cnt > 0) {
      return;
    }

    // 1. Ensure billing_settings
    let billingRows = (await queryRunner.query(
      `SELECT id FROM billing_settings WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [tutorId],
    )) as { id: string }[];

    if (!billingRows.length) {
      billingRows = (await queryRunner.query(
        `INSERT INTO billing_settings (user_id, valid_from, timezone, period_mode, due_rule, due_value)
         VALUES ($1, '2026-10-01', 'Asia/Ho_Chi_Minh', 'CALENDAR_MONTH', 'DAYS_AFTER_CLOSE', 7)
         RETURNING id`,
        [tutorId],
      )) as { id: string }[];
    }
    const billingSettingId = billingRows[0].id;

    // 2. Ensure tuition_templates
    let templateRows = (await queryRunner.query(
      `SELECT id FROM tuition_templates WHERE user_id = $1 AND is_current = true LIMIT 1`,
      [tutorId],
    )) as { id: string }[];

    if (!templateRows.length) {
      templateRows = (await queryRunner.query(
        `INSERT INTO tuition_templates (user_id, version_no, title, teacher_display_name, payment_instructions, display_options, is_current)
         VALUES ($1, 1, 'Phiếu tổng kết học phí', $2, 'Phụ huynh vui lòng thanh toán đúng hạn và ghi rõ tên học sinh khi chuyển khoản.', '{"show_previous_debt":true,"show_lesson_notes":true,"show_unit_price":true}'::jsonb, true)
         RETURNING id`,
        [tutorId, tutorName],
      )) as { id: string }[];
    }
    const templateId = templateRows[0].id;

    // 3. Seed Students, Status History & Fee Rates
    const studentDefs = [
      {
        name: 'Nguyễn Minh Anh',
        cls: 'Lớp 7A',
        subject: 'Tiếng Anh',
        status: 'ACTIVE',
        fee: 180000,
        weekday: 1,
        startTime: '17:00',
        endTime: '18:30',
      },
      {
        name: 'Trần Bảo Ngọc',
        cls: 'Lớp 8B',
        subject: 'Tiếng Anh',
        status: 'ACTIVE',
        fee: 200000,
        weekday: 2,
        startTime: '18:30',
        endTime: '20:00',
      },
      {
        name: 'Lê Gia Huy',
        cls: 'Lớp 6C',
        subject: 'Tiếng Anh',
        status: 'ACTIVE',
        fee: 150000,
        weekday: 3,
        startTime: '17:00',
        endTime: '18:00',
      },
      {
        name: 'Phạm Khánh Linh',
        cls: 'Lớp 9A',
        subject: 'Tiếng Anh',
        status: 'ACTIVE',
        fee: 220000,
        weekday: 4,
        startTime: '19:00',
        endTime: '20:30',
      },
      {
        name: 'Vũ Thảo My',
        cls: 'Lớp 7C',
        subject: 'Tiếng Anh',
        status: 'PAUSED',
        fee: 170000,
        weekday: 6,
        startTime: '09:00',
        endTime: '10:30',
      },
    ];

    const studentIds: string[] = [];
    const feeRateIds: string[] = [];
    const recurringIds: string[] = [];

    for (const s of studentDefs) {
      const insertedStudent = (await queryRunner.query(
        `INSERT INTO students (user_id, full_name, class_name, subject, start_date, guardian_name, guardian_phone, notes)
         VALUES ($1, $2, $3, $4, '2026-10-01', $5, '0912345678', 'Học sinh chăm chỉ, tiếp thu tốt.')
         RETURNING id`,
        [tutorId, s.name, s.cls, s.subject, `Phụ huynh ${s.name.split(' ').slice(-1)[0]}`],
      )) as { id: string }[];
      const sid = insertedStudent[0].id;
      studentIds.push(sid);

      await queryRunner.query(
        `INSERT INTO student_status_history (student_id, status, effective_from, reason, changed_by)
         VALUES ($1, 'ACTIVE', '2026-10-01', 'Bắt đầu theo học', $2)`,
        [sid, tutorId],
      );
      if (s.status !== 'ACTIVE') {
        await queryRunner.query(
          `INSERT INTO student_status_history (student_id, status, effective_from, reason, changed_by)
           VALUES ($1, $2, '2026-12-01', 'Tạm nghỉ theo lịch gia đình', $3)`,
          [sid, s.status, tutorId],
        );
      }

      const insertedRate = (await queryRunner.query(
        `INSERT INTO student_fee_rates (student_id, amount, valid_from, reason, created_by)
         VALUES ($1, $2, '2026-10-01', 'Mức học phí ban đầu', $3)
         RETURNING id`,
        [sid, String(s.fee), tutorId],
      )) as { id: string }[];
      feeRateIds.push(insertedRate[0].id);

      const insertedRec = (await queryRunner.query(
        `INSERT INTO recurring_schedules (student_id, series_key, weekday, start_time, end_time, valid_from, valid_to, notes)
         VALUES ($1, uuid_generate_v4(), $2, $3, $4, '2026-10-01', $5, 'Lịch cố định hàng tuần')
         RETURNING id`,
        [sid, s.weekday, s.startTime, s.endTime, s.status === 'ACTIVE' ? null : '2026-12-01'],
      )) as { id: string }[];
      recurringIds.push(insertedRec[0].id);
    }

    // 4. Billing Periods (2026-11 and 2026-12)
    let p11 = (await queryRunner.query(
      `SELECT id FROM billing_periods WHERE user_id = $1 AND period_start = '2026-11-01'`,
      [tutorId],
    )) as { id: string }[];
    if (!p11.length) {
      p11 = (await queryRunner.query(
        `INSERT INTO billing_periods (user_id, billing_setting_id, period_start, period_end, label)
         VALUES ($1, $2, '2026-11-01', '2026-12-01', '2026-11') RETURNING id`,
        [tutorId, billingSettingId],
      )) as { id: string }[];
    }
    const periodNovId = p11[0].id;

    let p12 = (await queryRunner.query(
      `SELECT id FROM billing_periods WHERE user_id = $1 AND period_start = '2026-12-01'`,
      [tutorId],
    )) as { id: string }[];
    if (!p12.length) {
      p12 = (await queryRunner.query(
        `INSERT INTO billing_periods (user_id, billing_setting_id, period_start, period_end, label)
         VALUES ($1, $2, '2026-12-01', '2027-01-01', '2026-12') RETURNING id`,
        [tutorId, billingSettingId],
      )) as { id: string }[];
    }
    const periodDecId = p12[0].id;

    // 5. Seed Lessons (Nov TAUGHT + Dec TAUGHT/ABSENT/PENDING/CANCELLED)
    const novLessonIds: string[][] = [[], [], [], []];
    const lessonSpecs = [
      // Nov 2026 taught lessons (for finalized Nov statements & payments)
      { idx: 0, date: '2026-11-02', status: 'TAUGHT', note: 'Ôn thì hiện tại đơn & tiếp diễn' },
      { idx: 0, date: '2026-11-09', status: 'TAUGHT', note: 'Luyện nghe Unit 3' },
      { idx: 0, date: '2026-11-16', status: 'TAUGHT', note: 'Bài kiểm tra giữa kỳ' },
      { idx: 0, date: '2026-11-23', status: 'TAUGHT', note: 'Chữa bài kiểm tra' },
      { idx: 1, date: '2026-11-03', status: 'TAUGHT', note: 'Ngữ pháp câu điều kiện' },
      { idx: 1, date: '2026-11-10', status: 'TAUGHT', note: 'Luyện đọc hiểu' },
      { idx: 1, date: '2026-11-17', status: 'TAUGHT', note: 'Viết đoạn văn ngắn' },
      { idx: 2, date: '2026-11-04', status: 'TAUGHT', note: 'Từ vựng chủ đề School' },
      { idx: 2, date: '2026-11-11', status: 'TAUGHT', note: 'Luyện phát âm' },
      { idx: 3, date: '2026-11-05', status: 'TAUGHT', note: 'Luyện đề thi vào 10' },
      { idx: 3, date: '2026-11-12', status: 'TAUGHT', note: 'Chuyên đề mệnh đề quan hệ' },
      // Dec 2026 lessons (mix of TAUGHT, ABSENT, PENDING overdue, PENDING upcoming, CANCELLED)
      { idx: 0, date: '2026-12-07', status: 'TAUGHT', note: 'Ôn tập cuối học kỳ 1' },
      { idx: 1, date: '2026-12-08', status: 'ABSENT', note: 'Học sinh xin nghỉ ốm' },
      { idx: 2, date: '2026-12-09', status: 'PENDING', note: 'Buổi đã qua giờ chờ xác nhận' },
      { idx: 3, date: '2026-12-10', status: 'PENDING', note: 'Buổi đã qua giờ chờ xác nhận' },
      { idx: 0, date: '2026-12-14', status: 'PENDING', note: 'Lịch tuần tới' },
      { idx: 1, date: '2026-12-15', status: 'PENDING', note: 'Lịch tuần tới' },
      { idx: 2, date: '2026-12-16', status: 'CANCELLED', note: 'Nghỉ lễ trường' },
      { idx: 3, date: '2026-12-17', status: 'PENDING', note: 'Lịch tuần tới' },
    ];

    let firstPendingLessonId: string | null = null;
    let firstOverdueLessonId: string | null = null;

    for (const spec of lessonSpecs) {
      const s = studentDefs[spec.idx];
      const sid = studentIds[spec.idx];
      const startIso = `${spec.date}T${s.startTime}:00+07:00`;
      const endIso = `${spec.date}T${s.endTime}:00+07:00`;
      const charge = spec.status === 'TAUGHT' ? String(s.fee) : spec.status === 'ABSENT' || spec.status === 'CANCELLED' ? '0' : null;
      const confirmedAt = spec.status === 'TAUGHT' || spec.status === 'ABSENT' ? `${spec.date}T21:00:00+07:00` : null;

      const ins = (await queryRunner.query(
        `INSERT INTO lessons (user_id, student_id, recurring_schedule_id, source, start_at, end_at, status, fee_rate_id, base_fee, applied_fee, fee_source, charge_amount, notes, confirmed_at, request_key)
         VALUES ($1, $2, $3, 'RECURRING', $4, $5, $6, $7, $8, $8, 'DEFAULT', $9, $10, $11, uuid_generate_v4())
         RETURNING id`,
        [tutorId, sid, recurringIds[spec.idx], startIso, endIso, spec.status, feeRateIds[spec.idx], String(s.fee), charge, spec.note, confirmedAt],
      )) as { id: string }[];

      if (spec.date.startsWith('2026-11')) {
        novLessonIds[spec.idx].push(ins[0].id);
      }
      if (spec.date >= '2026-12-14' && spec.status === 'PENDING' && !firstPendingLessonId) {
        firstPendingLessonId = ins[0].id;
      }
      if (spec.date < '2026-12-13' && spec.status === 'PENDING' && !firstOverdueLessonId) {
        firstOverdueLessonId = ins[0].id;
      }
    }

    // 6. Finalized Nov Statements + Versions + Items + Payments (Paid, Partial, Unpaid Overdue)
    const novStmtIds: string[] = [];
    const novTotals: number[] = [];

    for (let i = 0; i < 4; i++) {
      const s = studentDefs[i];
      const count = novLessonIds[i].length;
      const total = count * s.fee;
      novTotals.push(total);
      const dueDate = i === 2 ? '2026-12-05' : '2026-12-15'; // Student 2 (Lê Gia Huy) is overdue!

      const stmtIns = (await queryRunner.query(
        `INSERT INTO tuition_statements (student_id, period_id, status, closed_at, due_date)
         VALUES ($1, $2, 'FINALIZED', '2026-12-01T10:00:00+07:00', $3)
         RETURNING id`,
        [studentIds[i], periodNovId, dueDate],
      )) as { id: string }[];
      const stmtId = stmtIns[0].id;
      novStmtIds.push(stmtId);

      const verIns = (await queryRunner.query(
        `INSERT INTO tuition_statement_versions (statement_id, version_no, template_id, student_name_snapshot, teacher_name_snapshot, presentation_snapshot, lesson_total, adjustment_total, total_due, closed_by)
         VALUES ($1, 1, $2, $3, $4, '{"title":"Phiếu tổng kết học phí"}'::jsonb, $5, 0, $5, $6)
         RETURNING id`,
        [stmtId, templateId, s.name, tutorName, String(total), tutorId],
      )) as { id: string }[];
      const verId = verIns[0].id;

      for (let li = 0; li < novLessonIds[i].length; li++) {
        await queryRunner.query(
          `INSERT INTO tuition_statement_items (statement_version_id, line_no, kind, lesson_id, description, lesson_status_snapshot, applied_fee_snapshot, amount)
           VALUES ($1, $2, 'LESSON', $3, 'Buổi học theo lịch cố định', 'TAUGHT', $4, $4)`,
          [verId, li + 1, novLessonIds[i][li], String(s.fee)],
        );
      }
    }

    // Payments: Student 0 PAID full, Student 1 PARTIAL (300k/600k), Student 2 UNPAID (overdue)
    const pay0 = (await queryRunner.query(
      `INSERT INTO payments (student_id, received_date, amount, method, reference_code, notes, status, request_key, recorded_by)
       VALUES ($1, '2026-12-03', $2, 'BANK_TRANSFER', 'VCB-991021', 'Phụ huynh chuyển khoản đủ kỳ 11', 'ACTIVE', uuid_generate_v4(), $3)
       RETURNING id`,
      [studentIds[0], String(novTotals[0]), tutorId],
    )) as { id: string }[];
    await queryRunner.query(
      `INSERT INTO payment_allocations (payment_id, statement_id, amount) VALUES ($1, $2, $3)`,
      [pay0[0].id, novStmtIds[0], String(novTotals[0])],
    );
    await queryRunner.query(
      `INSERT INTO payment_history (payment_id, actor_id, change_type, before_data, after_data)
       VALUES ($1, $2, 'CREATE', NULL, $3::jsonb)`,
      [pay0[0].id, tutorId, JSON.stringify({ amount: String(novTotals[0]), received_date: '2026-12-03', method: 'BANK_TRANSFER' })],
    );

    const pay1 = (await queryRunner.query(
      `INSERT INTO payments (student_id, received_date, amount, method, notes, status, request_key, recorded_by)
       VALUES ($1, '2026-12-06', '300000', 'CASH', 'Đóng trước một phần tiền mặt', 'ACTIVE', uuid_generate_v4(), $2)
       RETURNING id`,
      [studentIds[1], tutorId],
    )) as { id: string }[];
    await queryRunner.query(
      `INSERT INTO payment_allocations (payment_id, statement_id, amount) VALUES ($1, $2, '300000')`,
      [pay1[0].id, novStmtIds[1]],
    );
    await queryRunner.query(
      `INSERT INTO payment_history (payment_id, actor_id, change_type, before_data, after_data)
       VALUES ($1, $2, 'CREATE', NULL, '{"amount":"300000","received_date":"2026-12-06","method":"CASH"}'::jsonb)`,
      [pay1[0].id, tutorId],
    );

    // 7. Sample In-App Notifications
    await queryRunner.query(
      `INSERT INTO notifications (user_id, lesson_id, type, channel, scheduled_at, dedup_key, status, title, body, sent_at)
       VALUES ($1, $2, 'CONFIRM_LESSON', 'IN_APP', now(), $3, 'SENT', 'Cần xác nhận buổi học: Lê Gia Huy', 'Buổi học ngày 09/12/2026 (17:00–18:00) đã kết thúc nhưng chưa xác nhận.', now())
       ON CONFLICT (dedup_key) DO NOTHING`,
      [tutorId, firstOverdueLessonId, `SEED_CONFIRM_${tutorId}`],
    );

    await queryRunner.query(
      `INSERT INTO notifications (user_id, statement_id, type, channel, scheduled_at, dedup_key, status, title, body, sent_at)
       VALUES ($1, $2, 'DEBT', 'IN_APP', now(), $3, 'SENT', 'Công nợ quá hạn: Lê Gia Huy', 'Kỳ 2026-11 còn dư nợ 300.000 đ (hạn thanh toán 2026-12-05).', now())
       ON CONFLICT (dedup_key) DO NOTHING`,
      [tutorId, novStmtIds[2], `SEED_DEBT_${tutorId}`],
    );

    if (firstPendingLessonId) {
      await queryRunner.query(
        `INSERT INTO notifications (user_id, lesson_id, type, channel, scheduled_at, dedup_key, status, title, body, sent_at)
         VALUES ($1, $2, 'BEFORE_LESSON', 'IN_APP', now(), $3, 'SENT', 'Sắp đến giờ dạy: Nguyễn Minh Anh', 'Buổi học lúc 17:00–18:30 ngày 14/12/2026.', now())
         ON CONFLICT (dedup_key) DO NOTHING`,
        [tutorId, firstPendingLessonId, `SEED_BEFORE_${tutorId}`],
      );
    }

    await queryRunner.query(
      `INSERT INTO notifications (user_id, period_id, type, channel, scheduled_at, dedup_key, status, title, body, sent_at)
       VALUES ($1, $2, 'BILLING', 'IN_APP', now(), $3, 'SENT', 'Nhắc tổng kết học phí kỳ 2026-12', 'Hiện còn 4 học sinh có buổi học trong kỳ 2026-12 chưa chốt bảng học phí.', now())
       ON CONFLICT (dedup_key) DO NOTHING`,
      [tutorId, periodDecId, `SEED_BILLING_${tutorId}`],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM notifications WHERE dedup_key LIKE 'SEED_%'`,
    );
  }
}
