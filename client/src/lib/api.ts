// Typed fetch wrapper around the backend API.
// All calls go through Vite's dev proxy: /api -> http://localhost:4000

// In dev this is empty, so requests go to "/api/…" and Vite's proxy forwards
// them to localhost:4000. In production, set VITE_API_URL to the deployed API
// origin (e.g. https://taskflow-api.onrender.com).
const API_BASE = import.meta.env.VITE_API_URL ?? '';

const TOKEN_KEY = 'taskflow_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

/** Error carrying the HTTP status so callers/UI can react to it. */
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}/api${path}`, { ...options, headers });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (data as { error?: string }).error ?? 'Request failed';
    throw new ApiError(res.status, message);
  }
  return data as T;
}

// ---- Shared types ----
export type User = { id: string; email: string; createdAt: string };
export type AuthResponse = { token: string; user: User };

// ---- Auth endpoints ----
export const authApi = {
  // Registration no longer logs you in — it triggers a verification email.
  register: (email: string, password: string) =>
    apiFetch<{ message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  login: (email: string, password: string) =>
    apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  verify: (token: string) =>
    apiFetch<AuthResponse>('/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),
  resend: (email: string) =>
    apiFetch<{ message: string }>('/auth/resend', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  me: () => apiFetch<{ user: User }>('/auth/me'),
};

// ---- Tasks ----
export type Task = {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateTaskInput = { title: string; description?: string; dueDate?: string };
export type UpdateTaskInput = {
  title?: string;
  description?: string | null;
  completed?: boolean;
  dueDate?: string | null;
};

export const tasksApi = {
  list: () => apiFetch<{ tasks: Task[] }>('/tasks'),
  create: (input: CreateTaskInput) =>
    apiFetch<{ task: Task }>('/tasks', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: string, input: UpdateTaskInput) =>
    apiFetch<{ task: Task }>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  remove: (id: string) => apiFetch<void>(`/tasks/${id}`, { method: 'DELETE' }),
};
