import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Task } from '../types/todo';
import { formatTaskTimestamp } from '../utils/storage';

interface TaskItemProps {
  task: Task;
  onToggleStatus: (id: string) => void;
  onUpdateTask: (id: string, name: string, description: string) => void;
  onDeleteTask: (id: string) => void;
}

const MAX_NAME_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 400;

export function TaskItem({
  task,
  onToggleStatus,
  onUpdateTask,
  onDeleteTask,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(task.name);
  const [editDescription, setEditDescription] = useState(task.description);
  const [editError, setEditError] = useState<string | null>(null);
  const editInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
    }
  }, [isEditing]);

  const handleStartEdit = () => {
    setEditName(task.name);
    setEditDescription(task.description);
    setEditError(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditName(task.name);
    setEditDescription(task.description);
    setEditError(null);
    setIsEditing(false);
  };

  const handleSaveEdit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = editName.trim();
    if (!trimmedName) {
      setEditError('Task name cannot be empty.');
      editInputRef.current?.focus();
      return;
    }
    onUpdateTask(task.id, trimmedName, editDescription.trim());
    setEditError(null);
    setIsEditing(false);
  };

  const isCompleted = task.status === 'completed';

  if (isEditing) {
    return (
      <li className="rounded-xl border border-blue-300 bg-blue-50/30 p-4 sm:p-5">
        <form onSubmit={handleSaveEdit} noValidate className="space-y-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label
                htmlFor={`edit-name-${task.id}`}
                className="text-xs font-semibold text-slate-700"
              >
                Edit Task Name
              </label>
              <span className="text-xs text-slate-400 font-mono tabular-nums">
                {editName.length}/{MAX_NAME_LENGTH}
              </span>
            </div>
            <input
              ref={editInputRef}
              id={`edit-name-${task.id}`}
              type="text"
              value={editName}
              maxLength={MAX_NAME_LENGTH}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  handleCancelEdit();
                }
              }}
              onChange={(e) => {
                setEditName(e.target.value);
                if (editError && e.target.value.trim()) {
                  setEditError(null);
                }
              }}
              aria-invalid={editError ? 'true' : 'false'}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                editError
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/20'
              }`}
            />
            {editError && (
              <p
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{editError}</span>
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label
                htmlFor={`edit-desc-${task.id}`}
                className="text-xs font-semibold text-slate-700"
              >
                Edit Description
              </label>
              <span className="text-xs text-slate-400 font-mono tabular-nums">
                {editDescription.length}/{MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
            <textarea
              id={`edit-desc-${task.id}`}
              rows={2}
              value={editDescription}
              maxLength={MAX_DESCRIPTION_LENGTH}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  handleCancelEdit();
                }
              }}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Optional description..."
              className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={`group rounded-xl border p-4 sm:p-5 transition-colors duration-150 ${
        isCompleted
          ? 'border-slate-200/80 bg-slate-50/70'
          : 'border-slate-200 bg-white hover:border-blue-200'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onToggleStatus(task.id)}
            aria-label={
              isCompleted
                ? `Mark "${task.name}" as pending`
                : `Mark "${task.name}" as completed`
            }
            aria-pressed={isCompleted}
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
              isCompleted
                ? 'border-violet-600 bg-violet-600 text-white hover:bg-violet-700'
                : 'border-slate-300 bg-white text-transparent hover:border-blue-500'
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
          </button>

          <div className="min-w-0 flex-1">
            <h3
              className={`text-sm sm:text-base font-semibold leading-snug break-words ${
                isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {task.name}
            </h3>

            {task.description && (
              <p
                className={`mt-1 text-sm leading-relaxed break-words ${
                  isCompleted ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                {task.description}
              </p>
            )}

            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  isCompleted ? 'text-indigo-600' : 'text-violet-600'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isCompleted ? 'Completed' : 'Pending'}</span>
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-400">
                {formatTaskTimestamp(task.updatedAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0 pt-1 sm:pt-0">
          <button
            type="button"
            onClick={() => onToggleStatus(task.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 ${
              isCompleted
                ? 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                : 'border-blue-200 bg-blue-50/70 text-blue-700 hover:bg-blue-100'
            }`}
          >
            {isCompleted ? (
              <>
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark Pending</span>
              </>
            ) : (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Complete</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleStartEdit}
            aria-label={`Edit "${task.name}"`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => onDeleteTask(task.id)}
            aria-label={`Delete "${task.name}"`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </li>
  );
}
