import { AlertCircle, Plus, RotateCcw } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';

interface TaskFormProps {
  onAddTask: (name: string, description: string) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const MAX_NAME_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 400;

export function TaskForm({ onAddTask, inputRef }: TaskFormProps) {
  const internalRef = useRef<HTMLInputElement | null>(null);
  const nameInputRef = inputRef ?? internalRef;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setError('Please enter a task name before adding.');
      nameInputRef.current?.focus();
      return;
    }

    onAddTask(trimmedName, trimmedDescription);
    setName('');
    setDescription('');
    setError(null);
    nameInputRef.current?.focus();
  };

  const handleReset = () => {
    setName('');
    setDescription('');
    setError(null);
    nameInputRef.current?.focus();
  };

  return (
    <section
      aria-labelledby="add-task-heading"
      className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 id="add-task-heading" className="text-base font-semibold text-slate-900">
            Add New Task
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Capture an assignment, reading, or study goal.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="task-name-input" className="text-sm font-medium text-slate-700">
              Task Name <span className="text-violet-600">*</span>
            </label>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {name.length}/{MAX_NAME_LENGTH}
            </span>
          </div>
          <input
            ref={nameInputRef}
            id="task-name-input"
            type="text"
            value={name}
            maxLength={MAX_NAME_LENGTH}
            onChange={(e) => {
              setName(e.target.value);
              if (error && e.target.value.trim()) {
                setError(null);
              }
            }}
            placeholder="e.g., Review Chemistry Chapter 5 notes"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? 'task-name-error' : undefined}
            className={`w-full rounded-lg border bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
              error
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/20'
            }`}
          />
          {error && (
            <p
              id="task-name-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="task-desc-input" className="text-sm font-medium text-slate-700">
              Description
            </label>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {description.length}/{MAX_DESCRIPTION_LENGTH}
            </span>
          </div>
          <textarea
            id="task-desc-input"
            rows={3}
            value={description}
            maxLength={MAX_DESCRIPTION_LENGTH}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add details, textbook pages, or submission notes..."
            className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
          {(name.length > 0 || description.length > 0) && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:from-blue-700 hover:to-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Task</span>
          </button>
        </div>
      </form>
    </section>
  );
}
