export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://portfolio-beby-ruby.vercel.app/api';

export interface Project {
  _id: string;
  title: string;
  description: string;
  domain: 'Web Development' | 'AI/ML';
  technologies: string[];
  githubLink: string;
  liveLink: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

async function request<T>(path: string, init: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      // A body needs the JSON type; plain GETs stay "simple" and skip the CORS preflight.
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || `Request failed (${response.status})`);
  }
  return { data: data as T };
}

export const projectAPI = {
  getAll: (domain?: string) => {
    const query = domain ? `?domain=${encodeURIComponent(domain)}` : '';
    return request<{ success: boolean; projects: Project[] }>(
      `/user/projects${query}`,
    );
  },
  getById: (id: string) =>
    request<{ success: boolean; project: Project }>(`/user/projects/${id}`),
};

export const contactAPI = {
  async send(data: ContactFormData, signal?: AbortSignal) {
    const response = await request<{ success: boolean; message?: string }>('/user/contact', {
      method: 'POST', body: JSON.stringify(data), signal,
    });
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Could not confirm delivery. Please try again.');
    }
    return response;
  },
};

export default request;
