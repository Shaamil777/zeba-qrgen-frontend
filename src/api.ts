import axios from 'axios';
import type { User, QRCode, Analytics, QRCodeFormData } from './types';

const API_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({ baseURL: `${API_URL}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const auth = {
  login: async (email: string, password: string) => {
    const form = new URLSearchParams();
    form.append('username', email);
    form.append('password', password);
    const { data } = await api.post('/auth/login', form);
    localStorage.setItem('token', data.access_token);
    return data;
  },
  register: async (email: string, password: string, full_name: string) => {
    const { data } = await api.post('/auth/register', { email, password, full_name });
    return data;
  },
  me: async (): Promise<User> => {
    const { data } = await api.get('/auth/me');
    return data;
  },
  logout: () => localStorage.removeItem('token'),
};

export const qrcodes = {
  list: async (): Promise<QRCode[]> => {
    const { data } = await api.get('/qrcodes/');
    return data;
  },
  get: async (id: number): Promise<QRCode> => {
    const { data } = await api.get(`/qrcodes/${id}`);
    return data;
  },
  create: async (qr: QRCodeFormData): Promise<QRCode> => {
    const { data } = await api.post('/qrcodes/', qr);
    return data;
  },
  update: async (id: number, qr: Partial<QRCodeFormData>): Promise<QRCode> => {
    const { data } = await api.put(`/qrcodes/${id}`, qr);
    return data;
  },
  delete: async (id: number) => {
    await api.delete(`/qrcodes/${id}`);
  },
  uploadLogo: async (id: number, file: File) => {
    const form = new FormData();
    form.append('file', file);
    const { data } = await api.post(`/qrcodes/${id}/logo`, form);
    return data;
  },
};

export const analytics = {
  get: async (params?: { qr_id?: number; location?: string; start_date?: string; end_date?: string }): Promise<Analytics> => {
    const { data } = await api.get('/analytics/', { params });
    return data;
  },
  getLocations: async (): Promise<string[]> => {
    const { data } = await api.get('/analytics/locations');
    return data;
  },
  getContacts: async (qr_id?: number) => {
    const { data } = await api.get('/analytics/contacts', { params: qr_id ? { qr_id } : {} });
    return data;
  },
};

export const scan = {
  get: async (id: number) => {
    const { data } = await api.get(`/scan/${id}`);
    return data;
  },
  submitContact: async (qr_id: number, contact: { name: string; phone: string; message: string }) => {
    const { data } = await api.post(`/scan/${qr_id}/contact`, { qr_code_id: qr_id, ...contact });
    return data;
  },
};

export { API_URL };
