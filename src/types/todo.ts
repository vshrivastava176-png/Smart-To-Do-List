export type TaskStatus = 'pending' | 'completed';

export interface Task {
  id: string;
  name: string;
  description: string;
  status: TaskStatus;
  createdAt: number;
  updatedAt: number;
}

export type TaskSection = 'all' | 'pending' | 'completed' | 'split';

export type TaskSort = 'newest' | 'oldest' | 'pending-first';
