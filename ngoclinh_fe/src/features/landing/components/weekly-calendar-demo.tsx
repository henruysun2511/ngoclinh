import { EVENT_TONE, STATUS_TEXT } from "@/features/schedule/constant/schedule.constant";
import type { LessonStatus } from "@/features/schedule/types/schedule.types";

type SampleLesson = {
  student: string;
  time: string;
  status: LessonStatus;
};

const week: { day: string; date: number; lessons: SampleLesson[] }[] = [
  { day: "T2", date: 14, lessons: [{ student: "An", time: "19:00–20:30", status: "TAUGHT" }] },
  { day: "T3", date: 15, lessons: [
    { student: "Bình", time: "18:30–19:30", status: "PENDING" },
    { student: "Mai", time: "20:00–21:00", status: "PENDING" },
  ] },
  { day: "T4", date: 16, lessons: [] },
  { day: "T5", date: 17, lessons: [{ student: "An", time: "19:00–20:30", status: "PENDING" }] },
  { day: "T6", date: 18, lessons: [{ student: "Chi", time: "17:00–18:00", status: "ABSENT" }] },
  { day: "T7", date: 19, lessons: [] },
  { day: "CN", date: 20, lessons: [] },
];

const statuses: LessonStatus[] = ["PENDING", "TAUGHT", "ABSENT", "CANCELLED"];

export function WeeklyCalendarDemo() {
  return (
    <div className="weekly-showcase" data-testid="weekly-calendar-demo">
      <div className="weekly-book">
        <div className="weekly-binding" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => <i key={i} />)}
        </div>
        <div className="weekly-heading">
          <div><span>WEEKLY PLANNER</span><strong>Tháng 12</strong></div>
          <div><b>14 – 20/12/2026</b><small>Tuần minh họa</small></div>
        </div>
        <div className="showcase-scroll" tabIndex={0} role="region" aria-label="Lịch tuần minh họa, cuộn ngang khi cần">
          <div className="weekly-grid">
            {week.map(({day, date, lessons}) => (
              <div key={date} className={"weekly-day" + (date === 15 ? " sample-today" : "")}>
                <div className="weekly-day-label">{day}</div>
                <div className="weekly-date">{date}/12{date === 15 && <i aria-label="Ngày được chọn" />}</div>
                <div className="weekly-events">
                  {lessons.map(lesson => (
                    <div key={lesson.time} className={"weekly-event " + EVENT_TONE[lesson.status]} data-status={lesson.status}>
                      <small>{lesson.time}</small>
                      <b>{lesson.student}</b>
                      <span>{STATUS_TEXT[lesson.status]}</span>
                    </div>
                  ))}
                  {lessons.length === 0 && <span className="weekly-empty">—</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="weekly-legend">
          {statuses.map(status => <span key={status}><i className={EVENT_TONE[status]} />{STATUS_TEXT[status]}</span>)}
        </div>
      </div>
      <div className="weekly-sticky">
        <span aria-hidden="true" />
        <b>Tuần này ♡</b>
        <p>5 buổi trên lịch</p>
        <small>Chủ động từng khung giờ!</small>
      </div>
    </div>
  );
}
