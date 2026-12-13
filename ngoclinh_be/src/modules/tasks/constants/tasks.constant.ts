export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
  PAUSED = 'PAUSED',
  CANCELLED = 'CANCELLED',
}

export enum TaskPriority {
  URGENT = 'URGENT',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}
export enum TaskCategory {
  TEACHING = 'TEACHING',
  TUITION = 'TUITION',
  LEARNING = 'LEARNING',
  PERSONAL = 'PERSONAL',
  OTHER = 'OTHER',
}
export enum TaskDueKind {
  NONE = 'NONE',
  DATE = 'DATE',
  DATETIME = 'DATETIME',
}
export enum TaskReminderKind {
  BEFORE_DUE = 'BEFORE_DUE',
  AT = 'AT',
}

export const TASK_TRANSITIONS: Record<TaskStatus, readonly TaskStatus[]> = {
  TODO: [
    TaskStatus.IN_PROGRESS,
    TaskStatus.DONE,
    TaskStatus.PAUSED,
    TaskStatus.CANCELLED,
  ],
  IN_PROGRESS: [TaskStatus.DONE, TaskStatus.PAUSED, TaskStatus.CANCELLED],
  PAUSED: [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.CANCELLED],
  DONE: [TaskStatus.TODO, TaskStatus.IN_PROGRESS],
  CANCELLED: [],
};

export const ACTIVE_TASK_STATUSES = [TaskStatus.TODO, TaskStatus.IN_PROGRESS];
