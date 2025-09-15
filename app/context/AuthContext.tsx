import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI } from '../services/api';
import type { Usuario, AuthContextType, LoginCredenciales, RegistroCredenciales } from '../types/auth';

// Estado del auth
interface AuthState {
  usuario: Usuario | null;
  loading: boolean;
  error: string | null;
}

// Acciones del reducer
type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: Usuario }
  | { type: 'AUTH_ERROR'; payload: string }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'SET_LOADING'; payload: boolean };

// Reducer
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, loading: false, usuario: action.payload, error: null };
    case 'AUTH_ERROR':
      return { ...state, loading: false, error: action.payload, usuario: null };
    case 'AUTH_LOGOUT':
      return { ...state, usuario: null, loading: false, error: null };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
};

const initialState: AuthState = {
  usuario: null,
  loading: true,
  error: null,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Verificar si hay un token válido al inicializar
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      
      if (!token) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }

      try {
        const userData = await authAPI.getProfile();
        dispatch({ type: 'AUTH_SUCCESS', payload: userData });
      } catch (error) {
        localStorage.removeItem('token');
        dispatch({ type: 'AUTH_ERROR', payload: 'Token inválido' });
      }
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginCredenciales): Promise<void> => {
    dispatch({ type: 'AUTH_START' });
    
    try {
      const { token, usuario } = await authAPI.login(credentials);
      localStorage.setItem('token', token);
      dispatch({ type: 'AUTH_SUCCESS', payload: usuario });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error al iniciar sesión';
      dispatch({ type: 'AUTH_ERROR', payload: message });
      throw new Error(message);
    }
  };

  const register = async (credentials: RegistroCredenciales): Promise<void> => {
    dispatch({ type: 'AUTH_START' });
    
    try {
      const { token, usuario } = await authAPI.register(credentials);
      localStorage.setItem('token', token);
      dispatch({ type: 'AUTH_SUCCESS', payload: usuario });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error al registrarse';
      dispatch({ type: 'AUTH_ERROR', payload: message });
      throw new Error(message);
    }
  };

  const logout = (): void => {
    localStorage.removeItem('token');
    dispatch({ type: 'AUTH_LOGOUT' });
  };

  const value: AuthContextType = {
    usuario: state.usuario,
    loading: state.loading,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
};