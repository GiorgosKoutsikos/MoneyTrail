import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
});

export const getCategories = () => api.get('/categories/');
export const createCategory = (data) => api.post('/categories/', data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

export const getExpenses = (params) => api.get('/expenses/', { params });
export const createExpense = (data) => api.post('/expenses/', data);
export const updateExpense = (id, data) => api.put(`/expenses/${id}`, data);
export const deleteExpense = (id) => api.delete(`/expenses/${id}`);

export const getMonthlySummary = (params) =>
  api.get('/analytics/monthly-summary', { params });
export const getCategoryAnalytics = (params) =>
  api.get('/analytics/by-category', { params });
export const getYearlyAnalytics = (params) =>
  api.get('/analytics/yearly', { params });

export default api;
