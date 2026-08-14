/**
 * Axios API client.
 */
import { api } from './config';


export const authApi = {
  checkStatus: () => api.get('/auth/status'),
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  invite: (role) => api.post('/auth/invite', { role }),
  listUsers: () => api.get('/auth/users'),
  createUser: (data) => api.post('/auth/users', data),
  deleteUser: (id) => api.delete(`/auth/users/${id}`),
  renewKey: (data) => api.post('/auth/renew-key', data),
};

export const clientsApi = {
  list: () => api.get('/clients'),
  get: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post('/clients', data),
  bulkCreate: (data) => api.post('/clients/bulk', data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id) => api.delete(`/clients/${id}`),
};

export const productsApi = {
  list: () => api.get('/products'),
  get: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  bulkCreate: (data) => api.post('/products/bulk', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

export const quotesApi = {
  list: () => api.get('/quotes'),
  get: (id) => api.get(`/quotes/${id}`),
  nextRef: () => api.get('/quotes/next-ref'),
  create: (data) => api.post('/quotes', data),
  update: (id, data) => api.put(`/quotes/${id}`, data),
  delete: (id) => api.delete(`/quotes/${id}`),
  updateStatus: (id, status) => api.patch(`/quotes/${id}/status?status=${status}`),
  calculate: (data) => api.post('/quotes/calculate', data),
  downloadPdf: (id, params) => api.get(`/quotes/${id}/pdf`, { params: { ...params, t: Date.now() }, responseType: 'blob' }),
  downloadDocx: (id) => api.get(`/quotes/${id}/docx`, { responseType: 'blob' }),
};

export const settingsApi = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
  uploadLogo: (file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/settings/logo', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  uploadTemplate: (file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/settings/template', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};

export const templateApi = {
  get: () => api.get('/template'),
  update: (data) => api.put('/template', data),
};

export const backupsApi = {
  list: () => api.get('/backups'),
  create: () => api.post('/backups/create'),
  restore: (filename) => api.post(`/backups/restore/${filename}`),
};

export default api;
