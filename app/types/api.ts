export interface ApiResponse<T> {
  success: boolean;
  data: T;
  mensaje?: string;
}

export interface ApiError {
  mensaje: string;
  estado: number;
}