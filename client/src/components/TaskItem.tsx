import { useState, type FormEvent } from 'react';
import { useDeleteTask, useUpdateTask } from '../hooks/useTasks';
import type { Task, UpdateTaskInput } from '../lib/api';
import { formatDueDate, isOverdue, toDateInputValue, toIsoFromDateInput } from '../lib/date';

export function TaskItem({ task }: { task: Task }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [due, setDue] = useState(task.dueDate ? toDateInputValue(task.dueDate) : '');
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  function toggleCompleted() {
    updateTask.mutate({ id: task.id, input: { completed: !task.completed } });
  }

  function cancelEdit() {
    setTitle(task.title);
    setDescription(task.description ?? '');
    setDue(task.dueDate ? toDateInputValue(task.dueDate) : '');
    setEditing(false);
  }

  async function saveEdit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      cancelEdit();
      return;
    }
    const input: UpdateTaskInput = {
      title: trimmed,
      description: description.trim() || null,
      dueDate: due ? toIsoFromDateInput(due) : null,
    };
    try {
      await updateTask.mutateAsync({ id: task.id, input });
      setEditing(false);
    } catch {
      // Error is reflected via updateTask.isError below; keep the editor open.
    }
  }

  const overdue = task.dueDate && !task.completed && isOverdue(task.dueDate);
  const saveFailed = updateTask.isError || deleteTask.isError;

  return (
    <li className="border-b border-slate-100 py-3 last:border-b-0">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={toggleCompleted}
          className="h-4 w-4 shrink-0 accent-slate-800"
        />

        {editing ? (
          <form onSubmit={saveEdit} className="flex flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && cancelEdit()}
                className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-slate-800 outline-none focus:border-slate-500"
              />
              <input
                type="date"
                value={due}
                onChange={(e) => setDue(e.target.value)}
                className="rounded-md border border-slate-300 px-2 py-1 text-slate-600 outline-none focus:border-slate-500"
              />
              <button type="submit" className="text-sm font-medium text-slate-700 hover:underline">
                Save
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                className="text-sm text-slate-400 hover:underline"
              >
                Cancel
              </button>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              rows={2}
              className="w-full resize-none rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-700 outline-none focus:border-slate-500"
            />
          </form>
        ) : (
          <>
            <div className="flex flex-1 flex-col">
              <span className={task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}>
                {task.title}
              </span>
              {task.description && (
                <span className="mt-0.5 whitespace-pre-wrap text-sm text-slate-500">
                  {task.description}
                </span>
              )}
              {task.dueDate && (
                <span className={`mt-0.5 text-xs ${overdue ? 'text-red-600' : 'text-slate-400'}`}>
                  Due {formatDueDate(task.dueDate)}
                  {overdue ? ' · overdue' : ''}
                </span>
              )}
            </div>
            <button
              onClick={() => setEditing(true)}
              className="self-start text-sm text-slate-400 hover:text-slate-700"
            >
              Edit
            </button>
            <button
              onClick={() => deleteTask.mutate(task.id)}
              disabled={deleteTask.isPending}
              className="self-start text-sm text-slate-400 hover:text-red-600 disabled:opacity-50"
            >
              Delete
            </button>
          </>
        )}
      </div>

      {saveFailed && (
        <p className="mt-1 pl-7 text-xs text-red-600">Couldn’t save — please try again.</p>
      )}
    </li>
  );
}
