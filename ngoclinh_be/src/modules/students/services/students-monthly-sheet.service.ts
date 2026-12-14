import { BadRequestException, Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { DataSource } from 'typeorm';
import { MailerService } from '../../../infrastructures/mailer/mailer.service';
import { LessonStatus } from '../../schedule/constants/schedule.constant';
import { Lesson } from '../../schedule/entities/lesson.entity';
import { DEFAULT_TIMEZONE } from '../../settings/constants/settings.constant';
import {
  SendMonthlySheetEmailDto,
  UpsertDailyNoteDto,
} from '../dto/request/students.dto';
import { StudentDailyNote } from '../entities/student-daily-note.entity';
import { StudentNotFoundException } from '../exceptions/student.exception';
import { StudentRepository } from '../repositories/student.repository';

export interface MonthlySheetLessonRow {
  id: string;
  date_ymd: string;
  start_at: string;
  end_at: string;
  status: LessonStatus;
  subject: string | null;
  lesson_content: string | null;
  homework: string | null;
  notes: string | null;
  applied_fee: number;
  charge_amount: number | null;
  fee_amount: number;
  row_version: number;
}

export interface MonthlySheetDailyNoteRow {
  id: string;
  note_date: string;
  note: string;
}

export interface MonthlySheetData {
  student: {
    id: string;
    full_name: string;
    class_name: string | null;
    subject: string | null;
    guardian_name: string | null;
    guardian_email: string | null;
  };
  year: number;
  month: number;
  days_in_month: number;
  lessons: MonthlySheetLessonRow[];
  daily_notes: MonthlySheetDailyNoteRow[];
  summary: {
    total_taught: number;
    total_absent: number;
    total_cancelled: number;
    total_pending: number;
    total_lesson_fee: number;
    adjustment_total: number;
    total_due: number;
    total_paid: number;
    balance: number;
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toHcmYmd(date: Date): string {
  return date.toLocaleDateString('en-CA', { timeZone: DEFAULT_TIMEZONE });
}

function toHcmHm(date: Date): string {
  return date.toLocaleTimeString('en-GB', {
    timeZone: DEFAULT_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function formatHourShort(hm: string): string {
  const [h, m] = hm.split(':');
  const hourNum = Number(h);
  return m === '00' ? `${hourNum}h` : `${hourNum}h${m}`;
}

function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(amount)} đ`;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getThuLabel(year: number, month: number, day: number): string {
  const d = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return d === 0 ? '8' : String(d + 1);
}

@Injectable()
export class StudentsMonthlySheetService {
  constructor(
    private readonly students: StudentRepository,
    private readonly dataSource: DataSource,
    private readonly mailerService: MailerService,
  ) {}

  async getMonthlySheet(
    userId: string,
    studentId: string,
    year: number,
    month: number,
  ): Promise<MonthlySheetData> {
    const student = await this.students.findByIdForUser(userId, studentId);
    if (!student) throw new StudentNotFoundException();

    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const monthStartYmd = `${year}-${pad2(month)}-01`;
    const monthEndYmd = `${year}-${pad2(month)}-${pad2(daysInMonth)}`;
    const nextMonthYear = month === 12 ? year + 1 : year;
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextMonthStartYmd = `${nextMonthYear}-${pad2(nextMonth)}-01`;

    const rangeStart = new Date(`${monthStartYmd}T00:00:00+07:00`);
    const rangeEnd = new Date(`${nextMonthStartYmd}T00:00:00+07:00`);

    const [lessonEntities, dailyNoteEntities] = await Promise.all([
      this.dataSource
        .getRepository(Lesson)
        .createQueryBuilder('l')
        .where('l.user_id = :userId', { userId })
        .andWhere('l.student_id = :studentId', { studentId })
        .andWhere('l.start_at >= :rangeStart AND l.start_at < :rangeEnd', {
          rangeStart,
          rangeEnd,
        })
        .orderBy('l.start_at', 'ASC')
        .getMany(),
      this.dataSource
        .getRepository(StudentDailyNote)
        .createQueryBuilder('n')
        .where('n.user_id = :userId', { userId })
        .andWhere('n.student_id = :studentId', { studentId })
        .andWhere('n.note_date >= :monthStartYmd AND n.note_date <= :monthEndYmd', {
          monthStartYmd,
          monthEndYmd,
        })
        .orderBy('n.note_date', 'ASC')
        .getMany(),
    ]);

    const lessons: MonthlySheetLessonRow[] = lessonEntities.map((l) => {
      const appliedFee = Number(l.applied_fee);
      const chargeAmount =
        l.charge_amount !== null ? Number(l.charge_amount) : null;
      const feeAmount =
        l.status === LessonStatus.TAUGHT
          ? (chargeAmount ?? appliedFee)
          : chargeAmount ?? 0;
      return {
        id: l.id,
        date_ymd: toHcmYmd(l.start_at),
        start_at: l.start_at.toISOString(),
        end_at: l.end_at.toISOString(),
        status: l.status,
        subject: l.subject ?? null,
        lesson_content: l.lesson_content ?? null,
        homework: l.homework ?? null,
        notes: l.notes ?? null,
        applied_fee: appliedFee,
        charge_amount: chargeAmount,
        fee_amount: feeAmount,
        row_version: l.row_version,
      };
    });

    const dailyNotes: MonthlySheetDailyNoteRow[] = dailyNoteEntities.map((n) => ({
      id: n.id,
      note_date: String(n.note_date).slice(0, 10),
      note: n.note,
    }));

    let totalTaught = 0;
    let totalAbsent = 0;
    let totalCancelled = 0;
    let totalPending = 0;
    let totalLessonFee = 0;

    for (const lesson of lessons) {
      if (lesson.status === LessonStatus.TAUGHT) {
        totalTaught += 1;
        totalLessonFee += lesson.fee_amount;
      } else if (lesson.status === LessonStatus.ABSENT) {
        totalAbsent += 1;
        totalLessonFee += lesson.fee_amount;
      } else if (lesson.status === LessonStatus.CANCELLED) {
        totalCancelled += 1;
      } else {
        totalPending += 1;
      }
    }

    const tuitionRows: Array<{
      adjustment_total: string;
      total_paid: string;
    }> = await this.dataSource.query(
      `SELECT
        COALESCE((
          SELECT SUM(CASE WHEN ta.kind = 'DISCOUNT' THEN -ta.amount ELSE ta.amount END)
          FROM tuition_adjustments ta
          WHERE ta.statement_id = ts.id AND ta.status = 'ACTIVE'
        ), 0) AS adjustment_total,
        COALESCE((
          SELECT SUM(pa.amount)
          FROM payment_allocations pa
          WHERE pa.statement_id = ts.id
        ), 0) AS total_paid
      FROM billing_periods bp
      JOIN tuition_statements ts ON ts.period_id = bp.id AND ts.student_id = $2
      WHERE bp.user_id = $1
        AND bp.period_start <= $4::date
        AND bp.period_end >= $3::date
      ORDER BY (bp.period_start = $3::date) DESC, bp.period_start DESC
      LIMIT 1`,
      [userId, studentId, monthStartYmd, monthEndYmd],
    );

    const adjustmentTotal =
      tuitionRows.length > 0 ? Number(tuitionRows[0].adjustment_total) : 0;
    const totalPaid =
      tuitionRows.length > 0 ? Number(tuitionRows[0].total_paid) : 0;
    const totalDue = Math.max(0, totalLessonFee + adjustmentTotal);
    const balance = Math.max(0, totalDue - totalPaid);

    return {
      student: {
        id: student.id,
        full_name: student.full_name,
        class_name: student.class_name,
        subject: student.subject,
        guardian_name: student.guardian_name,
        guardian_email: student.guardian_email,
      },
      year,
      month,
      days_in_month: daysInMonth,
      lessons,
      daily_notes: dailyNotes,
      summary: {
        total_taught: totalTaught,
        total_absent: totalAbsent,
        total_cancelled: totalCancelled,
        total_pending: totalPending,
        total_lesson_fee: totalLessonFee,
        adjustment_total: adjustmentTotal,
        total_due: totalDue,
        total_paid: totalPaid,
        balance,
      },
    };
  }

  async upsertDailyNote(
    userId: string,
    studentId: string,
    dto: UpsertDailyNoteDto,
  ) {
    const student = await this.students.findByIdForUser(userId, studentId);
    if (!student) throw new StudentNotFoundException();

    const repo = this.dataSource.getRepository(StudentDailyNote);
    const noteText = dto.note?.trim() ?? '';

    if (!noteText) {
      await repo.delete({
        user_id: userId,
        student_id: studentId,
        note_date: dto.note_date,
      });
      return { note_date: dto.note_date, note: null };
    }

    const existing = await repo.findOne({
      where: {
        user_id: userId,
        student_id: studentId,
        note_date: dto.note_date,
      },
    });

    if (existing) {
      existing.note = noteText;
      const saved = await repo.save(existing);
      return { id: saved.id, note_date: dto.note_date, note: saved.note };
    }

    const created = await repo.save(
      repo.create({
        user_id: userId,
        student_id: studentId,
        note_date: dto.note_date,
        note: noteText,
      }),
    );
    return { id: created.id, note_date: dto.note_date, note: created.note };
  }

  private buildRows(data: MonthlySheetData) {
    const lessonsByDay = new Map<string, MonthlySheetLessonRow[]>();
    for (const l of data.lessons) {
      const list = lessonsByDay.get(l.date_ymd) ?? [];
      list.push(l);
      lessonsByDay.set(l.date_ymd, list);
    }
    const notesByDay = new Map<string, string>();
    for (const n of data.daily_notes) {
      notesByDay.set(n.note_date, n.note);
    }

    const rows: Array<{
      dayLabel: string;
      thuLabel: string;
      subjectText: string;
      isAbsentOrCancelled: boolean;
      timeText: string;
      contentText: string;
      homeworkText: string;
      noteText: string;
      confirmText: string;
      feeAmount: number | null;
    }> = [];

    for (let day = 1; day <= data.days_in_month; day += 1) {
      const ymd = `${data.year}-${pad2(data.month)}-${pad2(day)}`;
      const dayLabel = `${day}/${data.month}`;
      const thuLabel = getThuLabel(data.year, data.month, day);
      const dayLessons = lessonsByDay.get(ymd) ?? [];
      const dailyNote = notesByDay.get(ymd) ?? '';

      if (dayLessons.length === 0) {
        rows.push({
          dayLabel,
          thuLabel,
          subjectText: '',
          isAbsentOrCancelled: false,
          timeText: '',
          contentText: '',
          homeworkText: '',
          noteText: dailyNote,
          confirmText: '',
          feeAmount: null,
        });
      } else {
        dayLessons.forEach((lesson, idx) => {
          const isAbsent =
            lesson.status === LessonStatus.ABSENT ||
            lesson.status === LessonStatus.CANCELLED;
          const timeText = isAbsent
            ? ''
            : `${formatHourShort(toHcmHm(new Date(lesson.start_at)))} - ${formatHourShort(toHcmHm(new Date(lesson.end_at)))}`;
          const subjectText = isAbsent
            ? lesson.status === LessonStatus.CANCELLED
              ? 'hủy'
              : 'nghỉ'
            : lesson.subject || data.student.subject || '';
          const combinedNote = [
            lesson.notes || '',
            idx === 0 && dailyNote ? dailyNote : '',
          ]
            .filter(Boolean)
            .join('\n');

          rows.push({
            dayLabel: idx === 0 ? dayLabel : '',
            thuLabel: idx === 0 ? thuLabel : '',
            subjectText,
            isAbsentOrCancelled: isAbsent,
            timeText,
            contentText: lesson.lesson_content || '',
            homeworkText: lesson.homework || '',
            noteText: combinedNote,
            confirmText: lesson.status === LessonStatus.TAUGHT ? 'x' : '',
            feeAmount:
              lesson.status === LessonStatus.TAUGHT || lesson.fee_amount > 0
                ? lesson.fee_amount
                : null,
          });
        });
      }
    }

    return rows;
  }

  async exportExcel(
    userId: string,
    studentId: string,
    year: number,
    month: number,
  ): Promise<{ buffer: Buffer; filename: string; sheetData: MonthlySheetData }> {
    const data = await this.getMonthlySheet(userId, studentId, year, month);
    const rows = this.buildRows(data);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(`Tháng ${month}-${year}`);

    sheet.columns = [
      { width: 9 },
      { width: 7 },
      { width: 18 },
      { width: 16 },
      { width: 38 },
      { width: 22 },
      { width: 32 },
      { width: 11 },
      { width: 16 },
    ];

    const thinBorder: Partial<ExcelJS.Borders> = {
      top: { style: 'thin', color: { argb: 'FFD0D7DE' } },
      left: { style: 'thin', color: { argb: 'FFD0D7DE' } },
      bottom: { style: 'thin', color: { argb: 'FFD0D7DE' } },
      right: { style: 'thin', color: { argb: 'FFD0D7DE' } },
    };

    const titleRow = sheet.addRow([
      `THÁNG ${month}/${year} — ${data.student.full_name.toUpperCase()}`,
    ]);
    sheet.mergeCells('A1:I1');
    titleRow.height = 26;
    titleRow.getCell(1).font = {
      name: 'Times New Roman',
      size: 13,
      bold: true,
    };
    titleRow.getCell(1).alignment = {
      horizontal: 'center',
      vertical: 'middle',
    };
    titleRow.getCell(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE2EFDA' },
    };
    for (let c = 1; c <= 9; c += 1) {
      titleRow.getCell(c).border = thinBorder;
    }

    const headerRow = sheet.addRow([
      'Ngày',
      'Thứ',
      'Môn học',
      'Giờ học',
      'Nội dung buổi học',
      'BTVN',
      'GHI CHÚ',
      'Xác nhận',
      'Học phí',
    ]);
    headerRow.height = 24;
    for (let c = 1; c <= 9; c += 1) {
      const cell = headerRow.getCell(c);
      cell.font = { name: 'Times New Roman', size: 11, bold: true };
      cell.alignment = {
        horizontal: 'center',
        vertical: 'middle',
        wrapText: true,
      };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE2EFDA' },
      };
      cell.border = thinBorder;
    }

    for (const r of rows) {
      const excelRow = sheet.addRow([
        r.dayLabel,
        r.thuLabel,
        r.subjectText,
        r.timeText,
        r.contentText,
        r.homeworkText,
        r.noteText,
        r.confirmText,
        r.feeAmount !== null ? r.feeAmount : '',
      ]);

      for (let c = 1; c <= 9; c += 1) {
        const cell = excelRow.getCell(c);
        cell.font = {
          name: 'Times New Roman',
          size: 11,
          color:
            c === 3 && r.isAbsentOrCancelled
              ? { argb: 'FFC00000' }
              : { argb: 'FF111111' },
        };
        cell.border = thinBorder;
        if (c === 1 || c === 2 || c === 4 || c === 8) {
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        } else if (c === 9) {
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
          if (r.feeAmount !== null) {
            cell.numFmt = '#,##0" đ"';
          }
        } else {
          cell.alignment = {
            horizontal: 'left',
            vertical: 'middle',
            wrapText: true,
          };
        }
      }
    }

    const totalRowIndex = sheet.rowCount + 1;
    const totalRow = sheet.addRow([
      'TỔNG',
      '',
      '',
      '',
      '',
      '',
      '',
      data.summary.total_taught,
      data.summary.total_lesson_fee,
    ]);
    sheet.mergeCells(`A${totalRowIndex}:G${totalRowIndex}`);
    totalRow.height = 24;
    for (let c = 1; c <= 9; c += 1) {
      const cell = totalRow.getCell(c);
      cell.font = { name: 'Times New Roman', size: 11, bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE2EFDA' },
      };
      cell.border = thinBorder;
      cell.alignment = {
        horizontal: c === 9 ? 'right' : 'center',
        vertical: 'middle',
      };
      if (c === 9) {
        cell.numFmt = '#,##0" đ"';
      }
    }

    if (
      data.summary.adjustment_total !== 0 ||
      data.summary.total_paid > 0 ||
      data.summary.balance !== data.summary.total_lesson_fee
    ) {
      const summaryLines: Array<[string, number]> = [
        ['Điều chỉnh kỳ học phí', data.summary.adjustment_total],
        ['Tổng phải thu', data.summary.total_due],
        ['Đã thanh toán', data.summary.total_paid],
        ['Còn lại phải thu', data.summary.balance],
      ];
      for (const [label, val] of summaryLines) {
        const idx = sheet.rowCount + 1;
        const sRow = sheet.addRow([label, '', '', '', '', '', '', '', val]);
        sheet.mergeCells(`A${idx}:H${idx}`);
        for (let c = 1; c <= 9; c += 1) {
          const cell = sRow.getCell(c);
          cell.font = {
            name: 'Times New Roman',
            size: 11,
            bold: label === 'Còn lại phải thu',
          };
          cell.border = thinBorder;
          cell.alignment = {
            horizontal: c === 9 ? 'right' : 'right',
            vertical: 'middle',
          };
          if (c === 9) cell.numFmt = '#,##0" đ"';
        }
      }
    }

    const arrayBuffer = await workbook.xlsx.writeBuffer();
    const safeName = data.student.full_name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase();

    return {
      buffer: Buffer.from(arrayBuffer),
      filename: `bang-theo-doi-thang-${pad2(month)}-${year}-${safeName || 'hoc-sinh'}.xlsx`,
      sheetData: data,
    };
  }

  async sendEmailToParent(
    userId: string,
    studentId: string,
    dto: SendMonthlySheetEmailDto,
  ) {
    const { buffer, filename, sheetData } = await this.exportExcel(
      userId,
      studentId,
      dto.year,
      dto.month,
    );

    const recipient =
      dto.recipient_email?.trim() || sheetData.student.guardian_email?.trim();
    if (!recipient) {
      throw new BadRequestException(
        'Học sinh chưa có email phụ huynh. Vui lòng nhập email người nhận.',
      );
    }

    const rows = this.buildRows(sheetData);
    const bodyRowsHtml = rows
      .map((r) => {
        const subjectHtml = r.isAbsentOrCancelled
          ? `<span style="display:inline-block;padding:2px 7px;border:1px solid #2d2540;background:#e88ec6;color:#2d2540;font-weight:700;font-size:11px;border-radius:4px">${escapeHtml(r.subjectText)}</span>`
          : `<span style="font-weight:600">${escapeHtml(r.subjectText)}</span>`;
        const confirmHtml = r.confirmText
          ? `<span style="display:inline-block;padding:2px 7px;border:1px solid #2d2540;background:#69dfe1;color:#2d2540;font-weight:800;font-size:11px;border-radius:4px">${escapeHtml(r.confirmText)}</span>`
          : '';
        return `<tr>
          <td style="border-bottom:1px dashed #e88ec6;border-right:1px solid #e5e0eb;padding:6px 8px;text-align:center;font-weight:700">${escapeHtml(r.dayLabel)}</td>
          <td style="border-bottom:1px dashed #e88ec6;border-right:1px solid #e5e0eb;padding:6px 8px;text-align:center;color:#5d566e">${escapeHtml(r.thuLabel)}</td>
          <td style="border-bottom:1px dashed #e88ec6;border-right:1px solid #e5e0eb;padding:6px 8px">${subjectHtml}</td>
          <td style="border-bottom:1px dashed #e88ec6;border-right:1px solid #e5e0eb;padding:6px 8px;text-align:center;white-space:nowrap">${escapeHtml(r.timeText)}</td>
          <td style="border-bottom:1px dashed #e88ec6;border-right:1px solid #e5e0eb;padding:6px 8px;white-space:pre-line">${escapeHtml(r.contentText)}</td>
          <td style="border-bottom:1px dashed #e88ec6;border-right:1px solid #e5e0eb;padding:6px 8px;white-space:pre-line">${escapeHtml(r.homeworkText)}</td>
          <td style="border-bottom:1px dashed #e88ec6;border-right:1px solid #e5e0eb;padding:6px 8px;white-space:pre-line">${escapeHtml(r.noteText)}</td>
          <td style="border-bottom:1px dashed #e88ec6;border-right:1px solid #e5e0eb;padding:6px 8px;text-align:center">${confirmHtml}</td>
          <td style="border-bottom:1px dashed #e88ec6;padding:6px 8px;text-align:right;font-weight:700;white-space:nowrap">${r.feeAmount !== null ? escapeHtml(formatVnd(r.feeAmount)) : ''}</td>
        </tr>`;
      })
      .join('');

    const customMsgHtml = dto.custom_message
      ? `<p style="margin:0 0 14px;padding:10px 12px;background:#fff8db;border:1px solid #e6d17a;border-radius:4px">${escapeHtml(dto.custom_message).replaceAll('\n', '<br/>')}</p>`
      : '';

    const html = `
      <div style="font-family:Arial,sans-serif;color:#2d2540;font-size:13px;line-height:1.45">
        <p>Kính gửi Quý phụ huynh${sheetData.student.guardian_name ? ` <b>${escapeHtml(sheetData.student.guardian_name)}</b>` : ''},</p>
        <p>Gia sư xin gửi bảng tổng hợp lịch học, nội dung buổi học và học phí <b>Tháng ${dto.month}/${dto.year}</b> của em <b>${escapeHtml(sheetData.student.full_name)}</b> (file Excel đính kèm bên dưới).</p>
        ${customMsgHtml}
        <table style="border-collapse:collapse;width:100%;font-size:12px;border:2px solid #2d2540;background:#ffffff">
          <thead>
            <tr style="background:#e88ec6;color:#2d2540">
              <th colspan="9" style="border-bottom:2px solid #2d2540;padding:10px 12px;text-align:left;font-size:14px;font-weight:800;text-transform:uppercase">BẢNG THEO DÕI THÁNG ${dto.month}/${dto.year} — ${escapeHtml(sheetData.student.full_name)}</th>
            </tr>
            <tr style="background:#f6c964;color:#2d2540;font-size:11px;font-weight:800;text-transform:uppercase">
              <th style="border-bottom:2px solid #2d2540;border-right:1px solid #b89b4d;padding:8px 6px;text-align:center">Ngày</th>
              <th style="border-bottom:2px solid #2d2540;border-right:1px solid #b89b4d;padding:8px 6px;text-align:center">Thứ</th>
              <th style="border-bottom:2px solid #2d2540;border-right:1px solid #b89b4d;padding:8px 6px;text-align:left">Môn học</th>
              <th style="border-bottom:2px solid #2d2540;border-right:1px solid #b89b4d;padding:8px 6px;text-align:center">Giờ học</th>
              <th style="border-bottom:2px solid #2d2540;border-right:1px solid #b89b4d;padding:8px 6px;text-align:left">Nội dung buổi học</th>
              <th style="border-bottom:2px solid #2d2540;border-right:1px solid #b89b4d;padding:8px 6px;text-align:left">BTVN</th>
              <th style="border-bottom:2px solid #2d2540;border-right:1px solid #b89b4d;padding:8px 6px;text-align:left">GHI CHÚ</th>
              <th style="border-bottom:2px solid #2d2540;border-right:1px solid #b89b4d;padding:8px 6px;text-align:center">Xác nhận</th>
              <th style="border-bottom:2px solid #2d2540;padding:8px 6px;text-align:right">Học phí</th>
            </tr>
          </thead>
          <tbody>
            ${bodyRowsHtml}
            <tr style="background:#69dfe1;color:#2d2540;font-weight:800">
              <td colspan="7" style="border-top:2px solid #2d2540;border-right:1px solid #4fb3b5;padding:9px;text-align:center;text-transform:uppercase">Tổng cộng</td>
              <td style="border-top:2px solid #2d2540;border-right:1px solid #4fb3b5;padding:9px;text-align:center;color:#e63950;font-size:14px;font-weight:900">${sheetData.summary.total_taught}</td>
              <td style="border-top:2px solid #2d2540;padding:9px;text-align:right;color:#e63950;font-size:14px;font-weight:900;white-space:nowrap">${escapeHtml(formatVnd(sheetData.summary.total_lesson_fee))}</td>
            </tr>
          </tbody>
        </table>
        <p style="margin-top:12px">
          <b>Tổng phải thu:</b> ${escapeHtml(formatVnd(sheetData.summary.total_due))} &nbsp;|&nbsp;
          <b>Đã thanh toán:</b> <span style="color:#1b7a4b;font-weight:700">${escapeHtml(formatVnd(sheetData.summary.total_paid))}</span> &nbsp;|&nbsp;
          <b>Còn lại:</b> <span style="color:#b8324f;font-weight:700">${escapeHtml(formatVnd(sheetData.summary.balance))}</span>
        </p>
      </div>
    `;

    const sent = await this.mailerService.send({
      to: recipient,
      subject: `Bảng theo dõi học tập & học phí tháng ${dto.month}/${dto.year} — ${sheetData.student.full_name}`,
      html,
      attachments: [
        {
          filename,
          content: buffer,
          contentType:
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        },
      ],
    });

    if (!sent) {
      throw new BadRequestException(
        'Không thể gửi email lúc này. Vui lòng kiểm tra cấu hình SMTP của hệ thống.',
      );
    }

    return {
      sent: true,
      recipient_email: recipient,
      filename,
    };
  }
}
