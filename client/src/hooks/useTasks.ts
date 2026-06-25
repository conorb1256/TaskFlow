import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tasksApi, type CreateTaskInput, type Task, type UpdateTaskInput } from '../lib/api';

const TASKS_KEY = ['tasks'] as const;

/** Fetch the current user's tasks. */
export function useTasks() {
  return useQuery({
    queryKey: TASKS_KEY,
    queryFn: async () => (await tasksApi.list()).tasks,
  });
}

/** Create goes through invalidation — the server assigns the id, so there's
 *  nothing to optimistically render until it responds. */
export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => tasksApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

/**
 * Optimistic update: patch the cached task immediately, then roll back if the
 * request fails. `onSettled` refetches to reconcile with server truth
 * (e.g. the server-updated `updatedAt`).
 */
export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      tasksApi.update(id, input),
    onMutate: async ({ id, input }) => {
      await qc.cancelQueries({ queryKey: TASKS_KEY });
      const previous = qc.getQueryData<Task[]>(TASKS_KEY);
      qc.setQueryData<Task[]>(TASKS_KEY, (old) =>
        old?.map((t) => (t.id === id ? ({ ...t, ...input } as Task) : t)),
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) qc.setQueryData(TASKS_KEY, context.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

/** Optimistic delete: drop the task from the cache, restore it on failure. */
export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.remove(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: TASKS_KEY });
      const previous = qc.getQueryData<Task[]>(TASKS_KEY);
      qc.setQueryData<Task[]>(TASKS_KEY, (old) => old?.filter((t) => t.id !== id));
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) qc.setQueryData(TASKS_KEY, context.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}
