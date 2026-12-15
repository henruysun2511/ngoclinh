"use client";

import { useState, type DragEvent } from "react";
import { CalendarClock, CheckCheck, GripVertical, UserRound } from "lucide-react";
import { TASK_TRANSITIONS, TASK_STATUSES, TASK_CATEGORIES, TaskPriorityBadge } from "@/features/tasks/components/task-meta";
import type { TaskStatus, TaskCategory, TaskPriority } from "@/features/tasks/types/tasks.types";

const columns = ["TODO", "IN_PROGRESS", "DONE"] as const;
type BoardStatus = typeof columns[number];
type DemoTask = {
  id: string; title: string; status: BoardStatus; category: TaskCategory;
  priority: TaskPriority; due: string; student?: string; checklist: string;
};
const initialTasks: DemoTask[] = [
  { id: "prep", title: "Soạn bài cho An", status: "TODO", category: "TEACHING", priority: "HIGH", due: "18/12", student: "An", checklist: "1/3" },
  { id: "materials", title: "Chuẩn bị tài liệu", status: "TODO", category: "LEARNING", priority: "MEDIUM", due: "20/12", student: "Bình", checklist: "0/2" },
  { id: "fees", title: "Tổng kết học phí", status: "IN_PROGRESS", category: "TUITION", priority: "HIGH", due: "31/12", checklist: "2/4" },
  { id: "schedule", title: "Cập nhật lịch tuần", status: "DONE", category: "TEACHING", priority: "LOW", due: "14/12", checklist: "2/2" },
];

const nextStatus: Record<BoardStatus, BoardStatus> = { TODO: "IN_PROGRESS", IN_PROGRESS: "DONE", DONE: "TODO" };
const actionLabels: Record<BoardStatus, string> = { TODO: "Bắt đầu", IN_PROGRESS: "Hoàn thành", DONE: "Mở lại" };
const statusLabel = (status: TaskStatus) => TASK_STATUSES.find(item => item.value === status)?.label ?? status;

export function TaskBoardDemo() {
  const [tasks, setTasks] = useState(initialTasks);
  const [dragged, setDragged] = useState<string | null>(null);
  const [over, setOver] = useState<BoardStatus | null>(null);
  const [message, setMessage] = useState("Thử kéo thẻ hoặc bấm nút đổi trạng thái.");
  const canMove = (id: string, target: BoardStatus) => {
    const task = tasks.find(item => item.id === id);
    return Boolean(task && TASK_TRANSITIONS[task.status].includes(target));
  };
  function move(id: string, target: BoardStatus) {
    const task = tasks.find(item => item.id === id);
    if (!task || !canMove(id, target)) return;
    setTasks(current => current.map(item => item.id === id ? { ...item, status: target } : item));
    setMessage(`${task.title}: ${statusLabel(target)}.`);
  }
  function drop(event: DragEvent<HTMLDivElement>, target: BoardStatus) {
    event.preventDefault();
    if (dragged) move(dragged, target);
    setDragged(null);
    setOver(null);
  }

  return (
    <div className="task-showcase" data-testid="task-board-demo">
      <div className="task-showcase-heading">
        <span>Từng việc một, rồi sẽ xong! ♡</span>
        <button type="button" className="mini-btn" onClick={() => { setTasks(initialTasks); setDragged(null); setOver(null); setMessage("Đã đặt lại bảng minh họa."); }}>Đặt lại</button>
      </div>
      <div className="showcase-scroll" tabIndex={0} role="region" aria-label="Ba cột Kanban minh họa, cuộn ngang khi cần">
        <div className="task-showcase-grid">
          {columns.map(status => (
            <div key={status} data-column={status} className={"task-showcase-column" + (over === status ? " drag-over" : "")}
              role="group" aria-label={statusLabel(status)}
              onDragOver={event => { if (dragged && canMove(dragged, status)) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; setOver(status); } }}
              onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(null); }}
              onDrop={event => drop(event, status)}>
              <div className="task-showcase-column-head"><b>{statusLabel(status)}</b><span>{tasks.filter(task => task.status === status).length}</span></div>
              {tasks.filter(task => task.status === status).map(task => (
                <article key={task.id} className="task-showcase-card" data-task={task.id} draggable
                  onDragStart={event => { event.dataTransfer.setData("text/plain", task.id); event.dataTransfer.effectAllowed = "move"; setDragged(task.id); }}
                  onDragEnd={() => {setDragged(null); setOver(null);}}>
                  <div className="task-showcase-meta">
                    <span>{TASK_CATEGORIES.find(item => item.value === task.category)?.label}</span>
                    <GripVertical aria-hidden="true" size={13}/>
                  </div>
                  <TaskPriorityBadge priority={task.priority} />
                  <b className="task-showcase-title">{task.title}</b>
                  <div className="task-showcase-detail"><CalendarClock size={13} aria-hidden="true"/>{task.due}</div>
                  {task.student && <div className="task-showcase-detail"><UserRound size={13} aria-hidden="true"/>{task.student}</div>}
                  <div className="task-showcase-footer">
                    <span><CheckCheck size={13} aria-hidden="true"/>{task.checklist} mục</span>
                    <button type="button" className="mini-btn" aria-label={actionLabels[status] + ": " + task.title} onClick={() => move(task.id, nextStatus[status])}>{actionLabels[status]}</button>
                  </div>
                </article>
              ))}
              {tasks.every(task => task.status !== status) && <p className="task-showcase-empty">Cột này đang trống.</p>}
            </div>
          ))}
        </div>
      </div>
      <p className="task-showcase-message" aria-live="polite">{message}</p>
    </div>
  );
}
