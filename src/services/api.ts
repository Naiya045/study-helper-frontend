import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor – adds JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor – handles token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const { data } = await api.post('/Auth/refresh', { refreshToken });
          localStorage.setItem('token', data.token);
          localStorage.setItem('refreshToken', data.refreshToken);
          originalRequest.headers.Authorization = `Bearer ${data.token}`;
          return api(originalRequest);
        } catch (_refreshError) {
          localStorage.clear();
          window.location.href = '/login';
          return Promise.reject(_refreshError);
        }
      }
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const register = (email: string, password: string, role: string = 'User') =>
  api.post('/Auth/register', { email, password, role });

export const login = (email: string, password: string) =>
  api.post('/Auth/login', { email, password });

// Materials
export const getMaterials = (page: number = 1, pageSize: number = 10) =>
  api.get(`/Material?page=${page}&pageSize=${pageSize}`);

export const uploadMaterial = (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/Material/upload-pdf', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const deleteMaterial = (id: number) => api.delete(`/Material/${id}`);

// Questions
export interface QuestionFilterParams {
  type?: string;
  difficulty?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export const getQuestions = (materialId: number, params?: QuestionFilterParams) =>
  api.get(`/Question/material/${materialId}`, { params });

export interface GenerateQuestionsOptions {
  shortCount?: number;
  mcqCount?: number;
  longCount?: number;
  trueFalseCount?: number;
  difficulty?: string;
}

export const generateQuestions = (materialId: number, options: GenerateQuestionsOptions) =>
  api.post(`/Question/generate-ai-save/${materialId}`, options);

export const updateQuestion = (id: number, question: unknown) =>
  api.put(`/Question/${id}`, question);

export const deleteQuestion = (id: number) => api.delete(`/Question/${id}`);

export default api;