import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 12000,
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Request timed out. Please try again.'));
    }
    if (!err.response) {
      return Promise.reject(new Error('Network error. Check your connection and server status.'));
    }
    const msg = err.response?.data?.message || `Request failed (${err.response.status})`;
    return Promise.reject(new Error(msg));
  }
);

export const taskAPI = {
  getAll: (params) => api.get('/tasks', { params }),
  getStats: () => api.get('/tasks/stats'),
  getById: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
  bulkUpdate: (data) => api.patch('/tasks/bulk', data),
  bulkDelete: (ids) => api.delete('/tasks/bulk', { data: { ids } }),
  health: () => api.get('/health'),
};

export default api;
