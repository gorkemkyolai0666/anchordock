const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4542/api';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('anchordock_token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('anchordock_token');
    localStorage.removeItem('anchordock_user');
    window.location.href = '/login';
    throw new ApiError(401, 'Oturum süresi doldu');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Bir hata oluştu' }));
    throw new ApiError(response.status, error.message || `HTTP ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

    register: (data: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      marinaName: string;
      city?: string;
      region?: string;
    }) => fetchAPI('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

    me: () => fetchAPI('/auth/me'),
  },

  dashboard: {
    stats: () => fetchAPI('/dashboard/stats'),
  },

  marina: {
    get: () => fetchAPI('/marina'),
    update: (data: Record<string, unknown>) =>
      fetchAPI('/marina', { method: 'PATCH', body: JSON.stringify(data) }),
  },

  owners: {
    list: (params?: { page?: number; search?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.search) query.set('search', params.search);
      const qs = query.toString();
      return fetchAPI(`/owners${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => fetchAPI(`/owners/${id}`),
    create: (data: Record<string, unknown>) =>
      fetchAPI('/owners', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      fetchAPI(`/owners/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/owners/${id}`, { method: 'DELETE' }),
  },

  berths: {
    list: (params?: { page?: number; status?: string; type?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.status) query.set('status', params.status);
      if (params?.type) query.set('type', params.type);
      const qs = query.toString();
      return fetchAPI(`/berths${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => fetchAPI(`/berths/${id}`),
    create: (data: Record<string, unknown>) =>
      fetchAPI('/berths', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      fetchAPI(`/berths/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/berths/${id}`, { method: 'DELETE' }),
  },

  vessels: {
    list: (params?: { page?: number; status?: string; ownerId?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.status) query.set('status', params.status);
      if (params?.ownerId) query.set('ownerId', params.ownerId);
      const qs = query.toString();
      return fetchAPI(`/vessels${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => fetchAPI(`/vessels/${id}`),
    create: (data: Record<string, unknown>) =>
      fetchAPI('/vessels', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      fetchAPI(`/vessels/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/vessels/${id}`, { method: 'DELETE' }),
  },

  mooringContracts: {
    list: (params?: { page?: number; status?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.status) query.set('status', params.status);
      const qs = query.toString();
      return fetchAPI(`/mooring-contracts${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => fetchAPI(`/mooring-contracts/${id}`),
    create: (data: Record<string, unknown>) =>
      fetchAPI('/mooring-contracts', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      fetchAPI(`/mooring-contracts/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/mooring-contracts/${id}`, { method: 'DELETE' }),
  },

  maintenanceTasks: {
    list: (params?: { page?: number; status?: string; vesselId?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.status) query.set('status', params.status);
      if (params?.vesselId) query.set('vesselId', params.vesselId);
      const qs = query.toString();
      return fetchAPI(`/maintenance-tasks${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => fetchAPI(`/maintenance-tasks/${id}`),
    create: (data: Record<string, unknown>) =>
      fetchAPI('/maintenance-tasks', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      fetchAPI(`/maintenance-tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/maintenance-tasks/${id}`, { method: 'DELETE' }),
  },

  fuelLogs: {
    list: (params?: { page?: number; vesselId?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.vesselId) query.set('vesselId', params.vesselId);
      const qs = query.toString();
      return fetchAPI(`/fuel-logs${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => fetchAPI(`/fuel-logs/${id}`),
    create: (data: Record<string, unknown>) =>
      fetchAPI('/fuel-logs', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      fetchAPI(`/fuel-logs/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/fuel-logs/${id}`, { method: 'DELETE' }),
  },
};
