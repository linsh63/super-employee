import { create } from 'zustand';
import type { AsyncTaskRecord, AsyncTaskType } from '@/types/domain';

interface AsyncTaskState {
  tasks: AsyncTaskRecord[];
  enqueueTask: (params: {
    id?: string;
    type: AsyncTaskType;
    label: string;
    silent?: boolean;
  }) => string;
  markCompleted: (taskId: string) => void;
  markFailed: (taskId: string) => void;
  getActiveVisibleTasks: () => AsyncTaskRecord[];
}

export const useAsyncTaskStore = create<AsyncTaskState>((set, get) => ({
  tasks: [],

  enqueueTask({ id, type, label, silent = false }) {
    const taskId = id ?? `task_${type}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const record: AsyncTaskRecord = {
      id: taskId,
      type,
      label,
      silent,
      status: 'running',
      createdAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };
    set((state) => ({ tasks: [record, ...state.tasks].slice(0, 30) }));
    return taskId;
  },

  markCompleted(taskId) {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: 'completed',
              completedAt: new Date().toLocaleTimeString('zh-CN', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            }
          : task,
      ),
    }));
  },

  markFailed(taskId) {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId ? { ...task, status: 'failed' } : task,
      ),
    }));
  },

  getActiveVisibleTasks() {
    return get().tasks.filter((task) => !task.silent && task.status === 'running');
  },
}));
