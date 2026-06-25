// Helpers for moving between an <input type="date"> value ("YYYY-MM-DD")
// and the ISO datetime strings the API stores.

/** "YYYY-MM-DD" -> ISO string, anchored at local noon to avoid off-by-one day. */
export function toIsoFromDateInput(value: string): string {
  return new Date(`${value}T12:00:00`).toISOString();
}

/** ISO string -> "YYYY-MM-DD" in the user's local time, for prefilling a date input. */
export function toDateInputValue(iso: string): string {
  const d = new Date(iso);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Human-friendly due-date label, e.g. "Jul 1, 2026". */
export function formatDueDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** True if the due date is in the past. */
export function isOverdue(iso: string): boolean {
  return new Date(iso).getTime() < Date.now();
}
