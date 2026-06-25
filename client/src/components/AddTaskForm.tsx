import { useState, type FormEvent } from 'react';
import { useCreateTask } from '../hooks/useTasks';
import { ApiError } from '../lib/api';
import { toIsoFromDateInput } from '../lib/date';

export function AddTaskForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const createTask = useCreateTask();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setError(null);
    try {
      await createTask.mutateAsync({
        title: trimmed,
        description: description.trim() || undefined,
        dueDate: dueDate ? toIsoFromDateInput(dueDate) : undefined,
      });
      setTitle('');
      setDescription('');
      setDueDate('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not add task');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task…"
          className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 text-slate-800 outline-none focus:border-slate-500"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          title="Due date (optional)"
          className="rounded-md border border-slate-300 px-3 py-2 text-slate-600 outline-none focus:border-slate-500"
        />
        <button
          type="submit"
          disabled={createTask.isPending || !title.trim()}
          className="rounded-md bg-slate-800 px-4 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          Add
        </button>
      </div>
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        rows={2}
        className="w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-slate-500"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
