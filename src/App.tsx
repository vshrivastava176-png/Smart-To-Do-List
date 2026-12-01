import {
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Columns2,
  ListTodo,
  Plus,
  Search,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StatsOverview } from './components/StatsOverview';
import { TaskForm } from './components/TaskForm';
import { TaskItem } from './components/TaskItem';
import type { Task, TaskSection, TaskSort } from './types/todo';
import {
  createTaskId,
  loadTasksFromStorage,
  saveTasksToStorage,
} from './utils/storage';

interface DeletedSnapshot {
  tasks: Task[];
  label: string;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [activeSection, setActiveSection] = useState<TaskSection>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<TaskSort>('pending-first');
  const [undoSnapshot, setUndoSnapshot] = useState<DeletedSnapshot | null>(null);

  const taskInputRef = useRef<HTMLInputElement | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const showUndoToast = (snapshotTasks: Task[], label: string) => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoSnapshot({ tasks: snapshotTasks, label });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoSnapshot(null);
      undoTimerRef.current = null;
    }, 6000);
  };

  const handleAddTask = (name: string, description: string) => {
    const now = Date.now();
    const newTask: Task = {
      id: createTaskId(),
      name,
      description,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleToggleStatus = (id: string) => {
    const now = Date.now();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              status: task.status === 'completed' ? 'pending' : 'completed',
              updatedAt: now,
            }
          : task
      )
    );
  };

  const handleUpdateTask = (id: string, name: string, description: string) => {
    const now = Date.now();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              name,
              description,
              updatedAt: now,
            }
          : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    showUndoToast(tasks, `Deleted "${target.name}"`);
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const handleClearCompleted = () => {
    const completedCount = tasks.filter((t) => t.status === 'completed').length;
    if (completedCount === 0) return;
    showUndoToast(
      tasks,
      `Cleared ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}`
    );
    setTasks((prev) => prev.filter((task) => task.status !== 'completed'));
  };

  const handleUndoDelete = () => {
    if (!undoSnapshot) return;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setTasks(undoSnapshot.tasks);
    setUndoSnapshot(null);
  };

  const focusNewTaskInput = () => {
    taskInputRef.current?.focus();
    taskInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const totalCount = tasks.length;
  const completedCount = useMemo(
    () => tasks.filter((t) => t.status === 'completed').length,
    [tasks]
  );
  const pendingCount = totalCount - completedCount;
  const completionRate =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const sortedAndFiltered = useMemo(() => {
    const matches = tasks.filter((task) => {
      if (!normalizedQuery) return true;
      return (
        task.name.toLowerCase().includes(normalizedQuery) ||
        task.description.toLowerCase().includes(normalizedQuery)
      );
    });

    const sorted = [...matches].sort((a, b) => {
      if (sortOrder === 'oldest') {
        return a.createdAt - b.createdAt;
      }
      if (sortOrder === 'pending-first') {
        if (a.status !== b.status) {
          return a.status === 'pending' ? -1 : 1;
        }
        return b.createdAt - a.createdAt;
      }
      return b.createdAt - a.createdAt;
    });

    return sorted;
  }, [tasks, normalizedQuery, sortOrder]);

  const pendingTasks = useMemo(
    () => sortedAndFiltered.filter((t) => t.status === 'pending'),
    [sortedAndFiltered]
  );

  const completedTasks = useMemo(
    () => sortedAndFiltered.filter((t) => t.status === 'completed'),
    [sortedAndFiltered]
  );

  const navItems = [
    {
      id: 'all' as const,
      label: 'All Tasks',
      count: totalCount,
      icon: ListTodo,
    },
    {
      id: 'pending' as const,
      label: 'Pending',
      count: pendingCount,
      icon: Clock,
    },
    {
      id: 'completed' as const,
      label: 'Completed',
      count: completedCount,
      icon: CheckCircle2,
    },
    {
      id: 'split' as const,
      label: 'Split View',
      count: totalCount,
      icon: Columns2,
    },
  ];

  const renderEmptyState = (section: 'all' | 'pending' | 'completed') => {
    const hasSearch = normalizedQuery.length > 0;
    let title = 'No tasks yet';
    let description =
      'Add your first assignment, reading, or study reminder using the task form.';

    if (hasSearch) {
      title = 'No matching tasks';
      description = `No tasks matched "${searchQuery.trim()}". Try a different keyword or clear the search filter.`;
    } else if (section === 'pending') {
      title = 'No pending tasks';
      description =
        totalCount === 0
          ? 'Your study schedule is clear. Add a new task to get started.'
          : 'All of your tasks are completed. Great work staying on top of your studies.';
    } else if (section === 'completed') {
      title = 'No completed tasks yet';
      description =
        'Mark any pending task as completed to track your finished coursework here.';
    }

    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{description}</p>
        <div className="mt-5 flex justify-center gap-2">
          {hasSearch ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Search</span>
            </button>
          ) : (
            section !== 'completed' && (
              <button
                type="button"
                onClick={focusNewTaskInput}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:from-blue-700 hover:to-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add New Task</span>
              </button>
            )
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 bg-white">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white">
            <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Smart To-Do List
          </span>
        </div>

        <nav aria-label="Task sections" className="flex-1 px-4 py-5 space-y-1">
          <p className="px-3 pb-2 text-xs font-semibold text-slate-400">
            Task Sections
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-blue-600' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-blue-700 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-5 border-t border-slate-100 space-y-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Study Progress</span>
              <span className="font-mono tabular-nums font-semibold text-violet-700">
                {completionRate}%
              </span>
            </div>
            <div
              className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-valuenow={completionRate}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Task completion progress"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs text-slate-500 tabular-nums">
              {completedCount} of {totalCount} tasks completed
            </p>
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={handleClearCompleted}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Completed ({completedCount})</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white">
                <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 text-balance">
                  Smart To-Do List
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  Student Planner · Saved automatically in your browser
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={focusNewTaskInput}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:from-blue-700 hover:to-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>New Task</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Summary Counts */}
            <StatsOverview
              totalCount={totalCount}
              pendingCount={pendingCount}
              completedCount={completedCount}
              activeSection={activeSection}
              onSelectSection={setActiveSection}
            />

            {/* Main Grid: Add Form + Task Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 lg:sticky lg:top-6">
                <TaskForm onAddTask={handleAddTask} inputRef={taskInputRef} />
              </div>

              <div className="lg:col-span-8 space-y-5">
                {/* Filter & Search Toolbar */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div
                      role="tablist"
                      aria-label="Task sections"
                      className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
                    >
                      {navItems.map((tab) => {
                        const isActive = activeSection === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveSection(tab.id)}
                            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 ${
                              isActive
                                ? 'bg-white text-blue-700 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <span>{tab.label}</span>
                            {tab.id !== 'split' && (
                              <span
                                className={`font-mono tabular-nums ${
                                  isActive ? 'text-violet-600' : 'text-slate-400'
                                }`}
                              >
                                {tab.count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {completedCount > 0 && (
                      <button
                        type="button"
                        onClick={handleClearCompleted}
                        className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 whitespace-nowrap shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Clear Completed</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search tasks by name or description..."
                        aria-label="Search tasks"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-9 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Clear search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <div className="sm:w-44 shrink-0">
                      <label htmlFor="sort-tasks-select" className="sr-only">
                        Sort tasks
                      </label>
                      <select
                        id="sort-tasks-select"
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value as TaskSort)}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 transition-colors focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      >
                        <option value="pending-first">Pending First</option>
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section Content */}
                {activeSection === 'all' && (
                  <section aria-labelledby="section-all-heading" className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <h2
                        id="section-all-heading"
                        className="text-base font-semibold text-slate-900"
                      >
                        All Tasks
                      </h2>
                      <span className="text-xs text-slate-500 font-mono tabular-nums">
                        Showing {sortedAndFiltered.length} of {totalCount}
                      </span>
                    </div>
                    {sortedAndFiltered.length === 0 ? (
                      renderEmptyState('all')
                    ) : (
                      <ul className="space-y-3">
                        {sortedAndFiltered.map((task) => (
                          <TaskItem
                            key={task.id}
                            task={task}
                            onToggleStatus={handleToggleStatus}
                            onUpdateTask={handleUpdateTask}
                            onDeleteTask={handleDeleteTask}
                          />
                        ))}
                      </ul>
                    )}
                  </section>
                )}

                {activeSection === 'pending' && (
                  <section aria-labelledby="section-pending-heading" className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <h2
                        id="section-pending-heading"
                        className="text-base font-semibold text-slate-900"
                      >
                        Pending Tasks
                      </h2>
                      <span className="text-xs text-violet-600 font-mono tabular-nums font-medium">
                        {pendingTasks.length} pending
                      </span>
                    </div>
                    {pendingTasks.length === 0 ? (
                      renderEmptyState('pending')
                    ) : (
                      <ul className="space-y-3">
                        {pendingTasks.map((task) => (
                          <TaskItem
                            key={task.id}
                            task={task}
                            onToggleStatus={handleToggleStatus}
                            onUpdateTask={handleUpdateTask}
                            onDeleteTask={handleDeleteTask}
                          />
                        ))}
                      </ul>
                    )}
                  </section>
                )}

                {activeSection === 'completed' && (
                  <section aria-labelledby="section-completed-heading" className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <h2
                        id="section-completed-heading"
                        className="text-base font-semibold text-slate-900"
                      >
                        Completed Tasks
                      </h2>
                      <span className="text-xs text-indigo-600 font-mono tabular-nums font-medium">
                        {completedTasks.length} completed
                      </span>
                    </div>
                    {completedTasks.length === 0 ? (
                      renderEmptyState('completed')
                    ) : (
                      <ul className="space-y-3">
                        {completedTasks.map((task) => (
                          <TaskItem
                            key={task.id}
                            task={task}
                            onToggleStatus={handleToggleStatus}
                            onUpdateTask={handleUpdateTask}
                            onDeleteTask={handleDeleteTask}
                          />
                        ))}
                      </ul>
                    )}
                  </section>
                )}

                {activeSection === 'split' && (
                  <div className="space-y-6">
                    <section aria-labelledby="split-pending-heading" className="space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <h2
                          id="split-pending-heading"
                          className="text-base font-semibold text-slate-900"
                        >
                          Pending
                        </h2>
                        <span className="text-xs text-violet-600 font-mono tabular-nums font-medium">
                          {pendingTasks.length} pending
                        </span>
                      </div>
                      {pendingTasks.length === 0 ? (
                        renderEmptyState('pending')
                      ) : (
                        <ul className="space-y-3">
                          {pendingTasks.map((task) => (
                            <TaskItem
                              key={task.id}
                              task={task}
                              onToggleStatus={handleToggleStatus}
                              onUpdateTask={handleUpdateTask}
                              onDeleteTask={handleDeleteTask}
                            />
                          ))}
                        </ul>
                      )}
                    </section>

                    <div className="border-t border-slate-200" />

                    <section aria-labelledby="split-completed-heading" className="space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <h2
                          id="split-completed-heading"
                          className="text-base font-semibold text-slate-900"
                        >
                          Completed
                        </h2>
                        <span className="text-xs text-indigo-600 font-mono tabular-nums font-medium">
                          {completedTasks.length} completed
                        </span>
                      </div>
                      {completedTasks.length === 0 ? (
                        renderEmptyState('completed')
                      ) : (
                        <ul className="space-y-3">
                          {completedTasks.map((task) => (
                            <TaskItem
                              key={task.id}
                              task={task}
                              onToggleStatus={handleToggleStatus}
                              onUpdateTask={handleUpdateTask}
                              onDeleteTask={handleDeleteTask}
                            />
                          ))}
                        </ul>
                      )}
                    </section>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Undo Delete Notification */}
      {undoSnapshot && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm text-white shadow-lg max-w-sm"
        >
          <span className="truncate">{undoSnapshot.label}</span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={() => setUndoSnapshot(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-slate-400 hover:text-white shrink-0"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
