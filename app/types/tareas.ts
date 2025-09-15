export interface Tareas {
  _id: string;
  titulo: string;
  descripcion?: string;
  completado: boolean;
  usuarioId: string;
  creado: string;
}

export interface CrearTareaDto {
  _id?: string;
  titulo: string;
  descripcion?: string;
  completado: boolean;
  usuarioId: string;
  creado: string;
}

export interface ActualizarTareaDto {
  _id?: string;
  titulo: string;
  descripcion?: string;
  completado: boolean;
  usuarioId: string;
  creado: string;
}
