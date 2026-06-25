import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useTasks } from '../hooks/useTasks';
import { AddTaskForm } from '../components/AddTaskForm';
import { TaskItem } from '../components/TaskItem';

type Filter = 'all' | 'active' | 'completed';
const FILTERS: Filter[] = ['all', 'active', 'completed'];

function TaskListSkeleton() {
  return (
    <div className="animate-pulse space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3 py-1">
          <div className="h-4 w-4 rounded bg-slate-200" />
          <div className="h-4 flex-1 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export default function TasksPage() {
  const { user, logout } = useAuth();
  const { data: tasks, isLoading, isError } = useTasks();
  const [filter, setFilter] = useState<Filter>('all');

  const remaining = tasks?.filter((t) => !t.completed).length ?? 0;
  const visible = tasks?.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <h1 className="text-xl font-bold text-slate-800">TaskFlow</h1>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-500 sm:inline">{user?.email}</span>
            <button
              onClick={logout}
              className="rounded-md border border-slate-300 px-3 py-1 text-slate-700 hover:bg-slate-100"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10">
        <AddTaskForm />

        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          {isLoading && <TaskListSkeleton />}
          {isError && <p className="text-red-600">Could not load tasks. Try refreshing.</p>}

          {tasks && tasks.length === 0 && (
            <p className="py-6 text-center text-slate-400">
              No tasks yet — add your first one above.
            </p>
          )}

          {tasks && tasks.length > 0 && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  {remaining} of {tasks.length} remaining
                </p>
                <div className="flex gap-1">
                  {FILTERS.map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`rounded-md px-2 py-1 text-xs capitalize ${
                        filter === f
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {visible && visible.length === 0 ? (
                <p className="py-6 text-center text-slate-400">No {filter} tasks.</p>
              ) : (
                <ul>
                  {visible?.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
