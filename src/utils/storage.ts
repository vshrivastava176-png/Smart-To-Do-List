import type { Task } from '../types/todo';

const STORAGE_KEY = 'smart_todo_student_tasks_v1';

const DEFAULT_STUDENT_TASKS: Task[] = [
  {
    id: 'starter-task-1',
    name: 'Complete Calculus Problem Set 4',
    description: 'Solve exercises 1 through 15 on integration by parts and review lecture notes.',
    status: 'pending',
    createdAt: Date.now() - 1000 * 60 * 120,
    updatedAt: Date.now() - 1000 * 60 * 120,
  },
  {
    id: 'starter-task-2',
    name: 'Prepare Biology Lab Report',
    description: 'Summarize microscopy observations, attach labeled diagrams, and proofread methodology.',
    status: 'pending',
    createdAt: Date.now() - 1000 * 60 * 60,
    updatedAt: Date.now() - 1000 * 60 * 60,
  },
  {
    id: 'starter-task-3',
    name: 'Submit History Essay Outline',
    description: 'Upload the thesis statement and three primary source citations to the course portal.',
    status: 'completed',
    createdAt: Date.now() - 1000 * 60 * 240,
    updatedAt: Date.now() - 1000 * 60 * 30,
  },
];

function isValidTask(item: unknown): item is Task {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.description === 'string' &&
    (candidate.status === 'pending' || candidate.status === 'completed') &&
    typeof candidate.createdAt === 'number' &&
    typeof candidate.updatedAt === 'number'
  );
}

export function loadTasksFromStorage(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      saveTasksToStorage(DEFAULT_STUDENT_TASKS);
      return DEFAULT_STUDENT_TASKS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

export function saveTasksToStorage(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore quota or storage restriction errors silently
  }
}

export function createTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatTaskTimestamp(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}
