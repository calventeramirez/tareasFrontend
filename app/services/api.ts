import axios from 'axios';
import type { AuthResponse, LoginCredenciales, RegistroCredenciales } from '../types/auth';
import type { Tareas, CrearTareaDto, ActualizarTareaDto } from '../types/tareas';

const API_BASE_URL = 'http://localhost:5000/api';

// Configurar axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para añadir el token de autenticación
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado o inválido
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (credentials: LoginCredenciales): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/login', credentials);
    return response.data;
  },

  register: async (credentials: RegistroCredenciales): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/registrar', credentials);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/verificar');
    return response.data;
  }
};

// Tasks API
export const tasksAPI = {
  getTasks: async (): Promise<Tareas[]> => {
    const response = await api.get<Tareas[]>('/tareas');
    return response.data;
  },

  createTask: async (taskData: CrearTareaDto): Promise<Tareas> => {
    const response = await api.post<Tareas>('/tareas', taskData);
    return response.data;
  },

  updateTask: async (id: string, taskData: ActualizarTareaDto): Promise<Tareas> => {
    const response = await api.put<Tareas>(`/tareas/${id}`, taskData);
    return response.data;
  },

  deleteTask: async (id: string): Promise<void> => {
    await api.delete(`/tareas/${id}`);
  },

  toggleTask: async (id: string): Promise<Tareas> => {
    const response = await api.patch<Tareas>(`/tareas/${id}/toggle`);
    return response.data;
  }
};