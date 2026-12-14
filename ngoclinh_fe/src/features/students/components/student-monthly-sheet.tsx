'use client';

import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Mail,
  Pencil,
  Printer,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { ErrorState, LoadingState } from '@/components/common/states';
import { extractErrorMessage } from '@/lib/api-error';
import { sessionsService } from '@/features/sessions/services/sessions.service';
import { toHcmTimeHm } from '@/features/schedule/components/lesson-status-badge';
import {
  studentsKeys,
  useSendMonthlySheetEmailMutation,
  useStudentMonthlySheetQuery,
  useUpsertStudentDailyNoteMutation,
} from '../queries/useStudentsQuery';
import { studentService } from '../services/student.service';
import type { MonthlySheetLessonRow } from '../types/student.types';
import { formatVnd } from './student-status-badge';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatHourShort(hm: string): string {
  const [h, m] = hm.split(':');
  const hourNum = Number(h);
  return m === '00' ? `${hourNum}h` : `${hourNum}h${m}`;
}

function getThuLabel(year: number, month: number, day: number): string {
  const d = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return d === 0 ? '8' : String(d + 1);
}

interface SheetRowItem {
  key: string;
  dateYmd: string;
  dayLabel: string;
  thuLabel: string;
  lesson: MonthlySheetLessonRow | null;
  dailyNote: string;
  subjectText: string;
  isAbsentOrCancelled: boolean;
  timeText: string;
  contentText: string;
  homeworkText: string;
  noteText: string;
  confirmText: string;
  feeAmount: number | null;
}

export function StudentMonthlySheet({
  studentId,
  guardianEmail,
}: {
  studentId: string;
  guardianEmail?: string | null;
}) {
  const now = useMemo(() => new Date(), []);
  const [year, setYear] = useState(() => now.getFullYear());
  const [month, setMonth] = useState(() => now.getMonth() + 1);
  const [exporting, setExporting] = useState(false);

  const queryClient = useQueryClient();
  const sheetQuery = useStudentMonthlySheetQuery(studentId, year, month);
  const upsertDailyNoteMutation = useUpsertStudentDailyNoteMutation(
    studentId,
    year,
    month,
  );
  const sendEmailMutation = useSendMonthlySheetEmailMutation(studentId);

  const [editingLesson, setEditingLesson] =
    useState<MonthlySheetLessonRow | null>(null);
  const [lessonSubject, setLessonSubject] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonHomework, setLessonHomework] = useState('');
  const [lessonNotes, setLessonNotes] = useState('');
  const [savingLesson, setSavingLesson] = useState(false);

  const [editingDailyDate, setEditingDailyDate] = useState<string | null>(null);
  const [dailyNoteInput, setDailyNoteInput] = useState('');

  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [customMessage, setCustomMessage] = useState('');

  const rows = useMemo<SheetRowItem[]>(() => {
    const data = sheetQuery.data;
    if (!data) return [];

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

    const built: SheetRowItem[] = [];
    for (let day = 1; day <= data.days_in_month; day += 1) {
      const ymd = `${data.year}-${pad2(data.month)}-${pad2(day)}`;
      const dayLabel = `${day}/${data.month}`;
      const thuLabel = getThuLabel(data.year, data.month, day);
      const dayLessons = lessonsByDay.get(ymd) ?? [];
      const dailyNote = notesByDay.get(ymd) ?? '';

      if (dayLessons.length === 0) {
        built.push({
          key: ymd,
          dateYmd: ymd,
          dayLabel,
          thuLabel,
          lesson: null,
          dailyNote,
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
            lesson.status === 'ABSENT' || lesson.status === 'CANCELLED';
          const timeText = isAbsent
            ? ''
            : `${formatHourShort(toHcmTimeHm(lesson.start_at))} - ${formatHourShort(toHcmTimeHm(lesson.end_at))}`;
          const subjectText = isAbsent
            ? lesson.status === 'CANCELLED'
              ? 'hủy'
              : 'nghỉ'
            : lesson.subject || data.student.subject || '';
          const combinedNote = [
            lesson.notes || '',
            idx === 0 && dailyNote ? dailyNote : '',
          ]
            .filter(Boolean)
            .join('\n');

          built.push({
            key: lesson.id,
            dateYmd: ymd,
            dayLabel: idx === 0 ? dayLabel : '',
            thuLabel: idx === 0 ? thuLabel : '',
            lesson,
            dailyNote: idx === 0 ? dailyNote : '',
            subjectText,
            isAbsentOrCancelled: isAbsent,
            timeText,
            contentText: lesson.lesson_content || '',
            homeworkText: lesson.homework || '',
            noteText: combinedNote,
            confirmText: lesson.status === 'TAUGHT' ? 'x' : '',
            feeAmount:
              lesson.status === 'TAUGHT' || lesson.fee_amount > 0
                ? lesson.fee_amount
                : null,
          });
        });
      }
    }
    return built;
  }, [sheetQuery.data]);

  const goPrevMonth = () => {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const openLessonEditor = (lesson: MonthlySheetLessonRow) => {
    setEditingLesson(lesson);
    setLessonSubject(lesson.subject ?? sheetQuery.data?.student.subject ?? '');
    setLessonContent(lesson.lesson_content ?? '');
    setLessonHomework(lesson.homework ?? '');
    setLessonNotes(lesson.notes ?? '');
  };

  const handleSaveLessonContent = async () => {
    if (!editingLesson) return;
    setSavingLesson(true);
    try {
      await sessionsService.updateLessonNotes(editingLesson.id, {
        subject: lessonSubject.trim() || null,
        lesson_content: lessonContent.trim() || null,
        homework: lessonHomework.trim() || null,
        notes: lessonNotes.trim() || null,
        row_version: editingLesson.row_version,
      });
      await queryClient.invalidateQueries({
        queryKey: studentsKeys.monthlySheet(studentId, year, month),
      });
      toast.success('Đã cập nhật nội dung buổi học.');
      setEditingLesson(null);
    } catch (error) {
      toast.error('Không thể cập nhật buổi học', {
        description: extractErrorMessage(error),
      });
    } finally {
      setSavingLesson(false);
    }
  };

  const openDailyNoteEditor = (ymd: string, currentNote: string) => {
    setEditingDailyDate(ymd);
    setDailyNoteInput(currentNote);
  };

  const handleSaveDailyNote = async () => {
    if (!editingDailyDate) return;
    await upsertDailyNoteMutation.mutateAsync({
      note_date: editingDailyDate,
      note: dailyNoteInput.trim() || null,
    });
    setEditingDailyDate(null);
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      await studentService.exportMonthlySheetExcel(studentId, year, month);
      toast.success('Đã xuất file Excel bảng theo dõi tháng.');
    } catch (error) {
      toast.error('Không thể xuất file Excel', {
        description: extractErrorMessage(error),
      });
    } finally {
      setExporting(false);
    }
  };

  const openEmailDialog = () => {
    setRecipientEmail(
      sheetQuery.data?.student.guardian_email ?? guardianEmail ?? '',
    );
    setCustomMessage('');
    setEmailDialogOpen(true);
  };

  const handleSendEmail = async () => {
    await sendEmailMutation.mutateAsync({
      year,
      month,
      recipient_email: recipientEmail.trim() || null,
      custom_message: customMessage.trim() || null,
    });
    setEmailDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      <style>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 8mm;
          }
          body * {
            visibility: hidden !important;
          }
          .monthly-sheet-print-area,
          .monthly-sheet-print-area * {
            visibility: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .monthly-sheet-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            overflow: visible !important;
            background: #ffffff !important;
            box-shadow: none !important;
          }
          .monthly-sheet-print-area table {
            min-width: 0 !important;
            width: 100% !important;
            font-size: 10.5px !important;
          }
          .monthly-sheet-print-area th,
          .monthly-sheet-print-area td {
            padding: 4px 6px !important;
          }
          .print-hidden {
            display: none !important;
          }
        }
      `}</style>

      <div className="print-hidden flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={goPrevMonth}
            aria-label="Tháng trước"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <div className="min-w-[140px] border-2 border-border bg-card px-3 py-1.5 text-center text-xs font-extrabold uppercase tracking-wide">
            Tháng {pad2(month)} / {year}
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={goNextMonth}
            aria-label="Tháng sau"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="size-4" />
            In / Lưu PDF
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={exporting}
            onClick={handleExportExcel}
          >
            <Download className="size-4" />
            Xuất Excel
          </Button>
          <Button type="button" size="sm" onClick={openEmailDialog}>
            <Mail className="size-4" />
            Gửi email phụ huynh
          </Button>
        </div>
      </div>

      {sheetQuery.isPending ? (
        <LoadingState label="Đang tải bảng theo dõi tháng..." />
      ) : sheetQuery.isError ? (
        <ErrorState
          title="Không thể tải bảng theo dõi tháng"
          message={extractErrorMessage(
            sheetQuery.error,
            'Vui lòng thử lại sau.',
          )}
          onRetry={() => sheetQuery.refetch()}
        />
      ) : (
        <>
          <div className="monthly-sheet-print-area overflow-x-auto border-2 border-border bg-card shadow-paper-mint">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border bg-pink px-4 py-3 text-[#2d2540]">
              <div className="text-sm font-extrabold uppercase tracking-wide">
                Bảng theo dõi tháng {month}/{year} — {sheetQuery.data.student.full_name}
              </div>
              <Badge tone="mint">
                {sheetQuery.data.summary.total_taught} buổi đã dạy
              </Badge>
            </div>

            <table className="w-full min-w-[920px] border-collapse text-left text-[13px] text-foreground">
              <thead>
                <tr>
                  <th className="w-16 border-b-2 border-r border-border/30 bg-primary px-3 py-[11px] text-center text-[11px] font-extrabold uppercase whitespace-nowrap">
                    Ngày
                  </th>
                  <th className="w-14 border-b-2 border-r border-border/30 bg-primary px-3 py-[11px] text-center text-[11px] font-extrabold uppercase whitespace-nowrap">
                    Thứ
                  </th>
                  <th className="w-36 border-b-2 border-r border-border/30 bg-primary px-3 py-[11px] text-[11px] font-extrabold uppercase whitespace-nowrap">
                    Môn học
                  </th>
                  <th className="w-32 border-b-2 border-r border-border/30 bg-primary px-3 py-[11px] text-center text-[11px] font-extrabold uppercase whitespace-nowrap">
                    Giờ học
                  </th>
                  <th className="border-b-2 border-r border-border/30 bg-primary px-3 py-[11px] text-[11px] font-extrabold uppercase whitespace-nowrap">
                    Nội dung buổi học
                  </th>
                  <th className="w-44 border-b-2 border-r border-border/30 bg-primary px-3 py-[11px] text-[11px] font-extrabold uppercase whitespace-nowrap">
                    BTVN
                  </th>
                  <th className="w-56 border-b-2 border-r border-border/30 bg-primary px-3 py-[11px] text-[11px] font-extrabold uppercase whitespace-nowrap">
                    GHI CHÚ
                  </th>
                  <th className="w-24 border-b-2 border-r border-border/30 bg-primary px-3 py-[11px] text-center text-[11px] font-extrabold uppercase whitespace-nowrap">
                    Xác nhận
                  </th>
                  <th className="w-32 border-b-2 bg-primary px-3 py-[11px] text-right text-[11px] font-extrabold uppercase whitespace-nowrap">
                    Học phí
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.key}
                    className={`group border-b-2 border-dashed border-pink/25 transition-colors last:border-0 ${
                      r.lesson ? 'hover:bg-primary/10' : 'hover:bg-muted/30'
                    }`}
                  >
                    <td className="border-r border-border/15 px-3 py-2 text-center font-bold whitespace-nowrap">
                      {r.dayLabel}
                    </td>
                    <td className="border-r border-border/15 px-3 py-2 text-center text-muted-foreground">
                      {r.thuLabel}
                    </td>
                    <td
                      onClick={() => r.lesson && openLessonEditor(r.lesson)}
                      className={`border-r border-border/15 px-3 py-2 ${
                        r.lesson ? 'cursor-pointer' : ''
                      }`}
                    >
                      {r.isAbsentOrCancelled ? (
                        <Badge tone="pink">{r.subjectText}</Badge>
                      ) : (
                        <span className="font-semibold">{r.subjectText}</span>
                      )}
                    </td>
                    <td
                      onClick={() => r.lesson && openLessonEditor(r.lesson)}
                      className={`border-r border-border/15 px-3 py-2 text-center whitespace-nowrap ${
                        r.lesson ? 'cursor-pointer' : ''
                      }`}
                    >
                      {r.timeText}
                    </td>
                    <td
                      onClick={() => r.lesson && openLessonEditor(r.lesson)}
                      className={`border-r border-border/15 px-3 py-2 whitespace-pre-line ${
                        r.lesson ? 'cursor-pointer' : ''
                      }`}
                    >
                      {r.contentText}
                    </td>
                    <td
                      onClick={() => r.lesson && openLessonEditor(r.lesson)}
                      className={`border-r border-border/15 px-3 py-2 whitespace-pre-line ${
                        r.lesson ? 'cursor-pointer' : ''
                      }`}
                    >
                      {r.homeworkText}
                    </td>
                    <td
                      onClick={() => {
                        if (r.lesson) {
                          openLessonEditor(r.lesson);
                        } else {
                          openDailyNoteEditor(r.dateYmd, r.dailyNote);
                        }
                      }}
                      className="cursor-pointer border-r border-border/15 px-3 py-2 whitespace-pre-line"
                      title={
                        r.lesson
                          ? 'Bấm để sửa nội dung & ghi chú buổi học'
                          : 'Bấm để thêm/sửa ghi chú ngày'
                      }
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span>{r.noteText}</span>
                        <Pencil className="print-hidden mt-0.5 size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>
                    </td>
                    <td className="border-r border-border/15 px-3 py-2 text-center font-extrabold">
                      {r.confirmText ? (
                        <Badge tone="mint">x</Badge>
                      ) : (
                        ''
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-bold tabular-nums whitespace-nowrap">
                      {r.feeAmount !== null ? formatVnd(r.feeAmount) : ''}
                    </td>
                  </tr>
                ))}

                <tr className="border-t-2 border-border bg-mint font-extrabold text-[#2d2540]">
                  <td
                    colSpan={7}
                    className="border-r border-border/30 px-3 py-2.5 text-center uppercase tracking-wide"
                  >
                    Tổng cộng
                  </td>
                  <td className="border-r border-border/30 px-3 py-2.5 text-center text-sm font-black text-[#e63950] tabular-nums">
                    {sheetQuery.data.summary.total_taught}
                  </td>
                  <td className="px-3 py-2.5 text-right text-sm font-black text-[#e63950] tabular-nums whitespace-nowrap">
                    {formatVnd(sheetQuery.data.summary.total_lesson_fee)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-border bg-card px-4 py-3 text-[13px]">
              <div className="flex flex-wrap items-center gap-4">
                {sheetQuery.data.summary.adjustment_total !== 0 && (
                  <span>
                    Điều chỉnh:{' '}
                    <b>{formatVnd(sheetQuery.data.summary.adjustment_total)}</b>
                  </span>
                )}
                <span>
                  Tổng phải thu:{' '}
                  <b>{formatVnd(sheetQuery.data.summary.total_due)}</b>
                </span>
                <span>
                  Đã thanh toán:{' '}
                  <b className="text-[#1b7a4b]">
                    {formatVnd(sheetQuery.data.summary.total_paid)}
                  </b>
                </span>
                <span>
                  Còn lại:{' '}
                  <b className="text-[#b8324f]">
                    {formatVnd(sheetQuery.data.summary.balance)}
                  </b>
                </span>
              </div>
              <span className="print-hidden text-xs text-muted-foreground">
                Mẹo: Bấm trực tiếp vào dòng buổi học hoặc ô GHI CHÚ để cập nhật nhanh.
              </span>
            </div>
          </div>
        </>
      )}

      <Dialog
        open={Boolean(editingLesson)}
        onOpenChange={(o) => !o && setEditingLesson(null)}
        title="Cập nhật nội dung buổi học"
        description={
          editingLesson
            ? `Ngày ${editingLesson.date_ymd} (${formatHourShort(toHcmTimeHm(editingLesson.start_at))} - ${formatHourShort(toHcmTimeHm(editingLesson.end_at))})`
            : undefined
        }
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditingLesson(null)}
            >
              Đóng
            </Button>
            <Button
              type="button"
              loading={savingLesson}
              onClick={handleSaveLessonContent}
            >
              Lưu thay đổi
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field id="sheet-lesson-subject" label="Môn học">
            <Input
              id="sheet-lesson-subject"
              value={lessonSubject}
              onChange={(e) => setLessonSubject(e.target.value)}
              placeholder="Ví dụ: Đại số, Hình học, Ôn tập..."
            />
          </Field>
          <Field id="sheet-lesson-content" label="Nội dung buổi học">
            <Textarea
              id="sheet-lesson-content"
              rows={3}
              value={lessonContent}
              onChange={(e) => setLessonContent(e.target.value)}
              placeholder="Kiến thức đã dạy trong buổi..."
            />
          </Field>
          <Field id="sheet-lesson-homework" label="BTVN">
            <Textarea
              id="sheet-lesson-homework"
              rows={2}
              value={lessonHomework}
              onChange={(e) => setLessonHomework(e.target.value)}
              placeholder="Bài tập về nhà..."
            />
          </Field>
          <Field id="sheet-lesson-notes" label="GHI CHÚ">
            <Textarea
              id="sheet-lesson-notes"
              rows={2}
              value={lessonNotes}
              onChange={(e) => setLessonNotes(e.target.value)}
              placeholder="Nhận xét buổi học..."
            />
          </Field>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(editingDailyDate)}
        onOpenChange={(o) => !o && setEditingDailyDate(null)}
        title="Ghi chú theo ngày"
        description={editingDailyDate ? `Ngày ${editingDailyDate}` : undefined}
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditingDailyDate(null)}
            >
              Đóng
            </Button>
            <Button
              type="button"
              loading={upsertDailyNoteMutation.isPending}
              onClick={handleSaveDailyNote}
            >
              Lưu ghi chú
            </Button>
          </>
        }
      >
        <Field id="sheet-daily-note" label="Nội dung ghi chú">
          <Textarea
            id="sheet-daily-note"
            rows={3}
            value={dailyNoteInput}
            onChange={(e) => setDailyNoteInput(e.target.value)}
            placeholder="Ví dụ: Bài thi giữa kì: 8.25 điểm (để trống để xóa ghi chú)"
          />
        </Field>
      </Dialog>

      <Dialog
        open={emailDialogOpen}
        onOpenChange={setEmailDialogOpen}
        title="Gửi bảng theo dõi tháng cho phụ huynh"
        description={`Tháng ${pad2(month)}/${year} — Kèm file Excel (.xlsx)`}
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEmailDialogOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              loading={sendEmailMutation.isPending}
              onClick={handleSendEmail}
            >
              <Mail className="size-4" />
              Gửi email ngay
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field
            id="sheet-email-recipient"
            label="Email phụ huynh"
            hint="Mặc định lấy từ hồ sơ học sinh; bạn có thể sửa lại trước khi gửi."
          >
            <Input
              id="sheet-email-recipient"
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="phuhuynh@example.com"
            />
          </Field>
          <Field id="sheet-email-message" label="Lời nhắn thêm (tùy chọn)">
            <Textarea
              id="sheet-email-message"
              rows={3}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="Ví dụ: Em gửi phụ huynh bảng tổng hợp tình hình học tập tháng 11 ạ."
            />
          </Field>
        </div>
      </Dialog>
    </div>
  );
}
