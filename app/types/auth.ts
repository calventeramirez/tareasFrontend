export interface Usuario {
  id: string;
  email: string;
  password: string;
}

export interface LoginCredenciales {
    email: string;
    password: string;
}

export interface RegistroCredenciales {
    email: string;
    password: string;
}

export interface AuthResponse {
  token: string;
  usuario: Usuario;
}

export interface AuthContextType {
  usuario: Usuario | null;
  loading: boolean;
  login: (credenciales: LoginCredenciales) => Promise<void>;
  register: (credenciales: RegistroCredenciales) => Promise<void>;
  logout: () => void;
}