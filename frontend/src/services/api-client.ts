// Use same-origin `/api/v1` on Vercel (via vercel.json rewrite) so HttpOnly session
// cookies stay 100% first-party and never get blocked in Incognito / Safari / iOS.
const isVercelHost =
  typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app');

const API_BASE_URL = isVercelHost
  ? '/api/v1'
  : import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || '/api/v1';

export class ApiClientError extends Error {
  status: number;
  code?: string;
  errors?: { field: string; message: string }[];
  details?: Record<string, unknown>;

  constructor(
    message: string,
    status: number,
    code?: string,
    errors?: { field: string; message: string }[],
    details?: Record<string, unknown>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
    this.details = details;
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new ApiClientError(
      json.message || `Request failed (${res.status})`,
      res.status,
      json.code,
      json.errors,
      json.details
    );
  }
  return json.data as T;
}

export const apiClient = {
  async get<T>(path: string): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleResponse<T>(res);
  },

  async post<T>(path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(res);
  },

  async patch<T>(path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(res);
  },

  async delete<T>(path: string): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    return handleResponse<T>(res);
  },

  async upload<T>(path: string, formData: FormData): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    return handleResponse<T>(res);
  },
};
