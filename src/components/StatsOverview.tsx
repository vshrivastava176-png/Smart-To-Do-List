import { CheckCircle2, Clock, ListTodo } from 'lucide-react';
import type { TaskSection } from '../types/todo';

interface StatsOverviewProps {
  totalCount: number;
  pendingCount: number;
  completedCount: number;
  activeSection: TaskSection;
  onSelectSection: (section: TaskSection) => void;
}

export function StatsOverview({
  totalCount,
  pendingCount,
  completedCount,
  activeSection,
  onSelectSection,
}: StatsOverviewProps) {
  const completionPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const cards = [
    {
      id: 'all' as const,
      label: 'Total Tasks',
      count: totalCount,
      subtitle: `${completionPercent}% overall completion`,
      icon: ListTodo,
      iconClass: 'text-blue-600 bg-blue-50',
      activeRing: 'border-blue-500 ring-2 ring-blue-500/15',
    },
    {
      id: 'pending' as const,
      label: 'Pending Tasks',
      count: pendingCount,
      subtitle: pendingCount === 1 ? '1 task remaining' : `${pendingCount} tasks remaining`,
      icon: Clock,
      iconClass: 'text-violet-600 bg-violet-50',
      activeRing: 'border-violet-500 ring-2 ring-violet-500/15',
    },
    {
      id: 'completed' as const,
      label: 'Completed Tasks',
      count: completedCount,
      subtitle: completedCount === 1 ? '1 task finished' : `${completedCount} tasks finished`,
      icon: CheckCircle2,
      iconClass: 'text-indigo-600 bg-indigo-50',
      activeRing: 'border-indigo-500 ring-2 ring-indigo-500/15',
    },
  ];

  return (
    <section aria-label="Task statistics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeSection === card.id;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectSection(card.id)}
            className={`group text-left bg-white rounded-xl border p-5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isActive
                ? card.activeRing
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                  {card.count}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${card.iconClass}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500 tabular-nums">{card.subtitle}</p>
          </button>
        );
      })}
    </section>
  );
}
