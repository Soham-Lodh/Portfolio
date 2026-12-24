import { Project, Message, AdminLoginResponse } from '../types/index.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

export class ApiError extends Error {
  status: number;
  response: { data: any; status: number };

  constructor(message: string, status: number, data: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.response = { data, status };
  }
}

async function request<T>(path: string, init: RequestInit = {}) {
  const headers: Record<string, string> = {
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    ...(init.headers as Record<string, string> | undefined),
  };
  const token = localStorage.getItem('adminToken');
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch (error) {
    throw new ApiError(error instanceof Error ? error.message : 'Network error', 0, null);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed (${response.status})`,
      response.status,
      data,
    );
  }
  return { data: data as T, status: response.status };
}

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await request<AdminLoginResponse>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return response.data;
  },
};

// User Projects API (for fetching all projects)
export const userProjectAPI = {
  getAll: async (domain?: string) => {
    const query = domain ? `?domain=${encodeURIComponent(domain)}` : '';
    const response = await request<{ success: boolean; projects: Project[] }>(
      `/user/projects${query}`,
    );
    return response.data;
  },
};

// Projects API (admin operations)
export const projectAPI = {
  add: async (projectData: Omit<Project, '_id'>) => {
    const response = await request('/admin/add-project', {
      method: 'POST',
      body: JSON.stringify(projectData),
    });
    return response.data;
  },
  edit: async (id: string, projectData: Partial<Project>) => {
    const response = await request(`/admin/edit-project/${id}`, {
      method: 'PUT',
      body: JSON.stringify(projectData),
    });
    return response.data;
  },
  delete: async (id: string) => {
    const response = await request(`/admin/delete-project/${id}`, { method: 'DELETE' });
    return response.data;
  },
};

// Messages API
export const messagesAPI = {
  getAll: async () => {
    const response = await request<{ success: boolean; count: number; messages: Message[] }>(
      '/admin/messages',
    );
    return response.data;
  },
  getById: async (id: string) => {
    const response = await request<{ success: boolean; message: Message }>(
      `/admin/messages/${id}`,
    );
    return response.data;
  },
  markAsRead: async (id: string) => {
    const response = await request(`/admin/messages/${id}/read`, { method: 'PUT' });
    return response.data;
  },
  delete: async (id: string) => {
    const response = await request(`/admin/messages/${id}`, { method: 'DELETE' });
    return response.data;
  },
};

export default request;
