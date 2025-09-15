import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Save,
  Loader2,
  AlertCircle,
  LogOut,
} from "lucide-react";
import { tasksAPI } from "../../services/api";

interface Tareas {
  _id: string;
  titulo: string;
  descripcion?: string;
  completado: boolean;
  usuarioId: string;
  creado: string;
}

export default function Dashboard() {
  const [tasks, setTasks] = useState<Tareas[]>([]);
  const [newTitulo, setNewTitulo] = useState("");
  const [newDescripcion, setNewDescripcion] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitulo, setEditingTitulo] = useState("");
  const [editingDescripcion, setEditingDescripcion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    cargarTareas();
  }, []);

  // Función para normalizar la fecha
  function normalizarFecha(dateString: string): string {
    if (!dateString) return new Date().toISOString();

    // Si ya es un formato ISO válido, devolverlo tal como está
    const isoDate = new Date(dateString);
    if (!isNaN(isoDate.getTime())) {
      return isoDate.toISOString();
    }

    // Si no es válido, devolver fecha actual
    return new Date().toISOString();
  }

  // Función para normalizar una tarea
  const normalizarTarea = (task: any): Tareas => {
    // Asegurarse de que la tarea tiene todas las propiedades necesarias
    if (!task || !task._id) {
      console.error("Tarea inválida recibida:", task);
      return {
        _id: `temp-${Date.now()}`,
        titulo: task?.titulo || "Sin título",
        descripcion: task?.descripcion || "",
        completado: task?.completado || false,
        usuarioId: task?.usuarioId || "",
        creado: normalizarFecha(task?.creado),
      };
    }

    return {
      _id: task._id,
      titulo: task.titulo || "Sin título",
      descripcion: task.descripcion || "",
      completado: Boolean(task.completado),
      usuarioId: task.usuarioId || "",
      creado: normalizarFecha(task.creado),
    };
  };

  const cargarTareas = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedTasks = await tasksAPI.getTasks();
      const normalizedTasks = fetchedTasks.map(normalizarTarea);
      setTasks(normalizedTasks);
    } catch (err) {
      setError("Error al cargar las tareas. Por favor, intenta de nuevo.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const anadirTarea = async () => {
    if (!newTitulo.trim()) return;
    try {
      setActionLoading("create");
      const userString = localStorage.getItem("usuario");
      const user = userString ? JSON.parse(userString) : null;

      const taskData = {
        titulo: newTitulo.trim(),
        descripcion: newDescripcion.trim(),
        completado: false,
        usuarioId: user?.id,
        creado: new Date().toISOString(),
      };

      const response = await tasksAPI.createTask(taskData);

      // Extraer la tarea del wrapper de respuesta
      const newTaskCreated = response.tarea || response;

      const normalizedTask = normalizarTarea(newTaskCreated);

      // Actualizar estado sin recargar
      setTasks((prevTasks) => [...prevTasks, normalizedTask]);
      setNewTitulo("");
      setNewDescripcion("");
    } catch (err) {
      setError("Error al crear la tarea. Por favor, intenta de nuevo.");
      console.error("Error creando tarea:", err);
      // En caso de error, recargar las tareas como fallback
      await cargarTareas();
    } finally {
      setActionLoading(null);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      setActionLoading(`delete-${id}`);
      await tasksAPI.deleteTask(id);

      // Actualizar estado sin recargar
      setTasks((prevTasks) => prevTasks.filter((task) => task._id !== id));
    } catch (err) {
      setError("Error al eliminar la tarea. Por favor, intenta de nuevo.");
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const toggleComplete = async (id: string) => {
    try {
      setActionLoading(`toggle-${id}`);
      const response = await tasksAPI.toggleTask(id);

      // Extraer la tarea del wrapper de respuesta si es necesario
      const updatedTask = response.tarea || response;
      const normalizedTask = normalizarTarea(updatedTask);

      // Actualizar estado sin recargar
      setTasks((prevTasks) =>
        prevTasks.map((task) => (task._id === id ? normalizedTask : task))
      );
    } catch (err) {
      setError("Error al actualizar la tarea. Por favor, intenta de nuevo.");
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const startEdit = (task: Tareas) => {
    setEditingId(task._id);
    setEditingTitulo(task.titulo);
    setEditingDescripcion(task.descripcion || "");
  };

  const saveEdit = async () => {
    if (!editingId || !editingTitulo.trim()) return;
    try {
      setActionLoading(`edit-${editingId}`);
      const taskToUpdate = tasks.find((task) => task._id === editingId);
      if (!taskToUpdate) return;

      const taskData = {
        titulo: editingTitulo.trim(),
        descripcion: editingDescripcion.trim(),
        completado: taskToUpdate.completado,
        usuarioId: taskToUpdate.usuarioId,
        creado: taskToUpdate.creado,
      };

      const response = await tasksAPI.updateTask(editingId, taskData);

      // Extraer la tarea del wrapper de respuesta si es necesario
      const updatedTask = response.tarea || response;
      const normalizedTask = normalizarTarea(updatedTask);

      // Actualizar estado sin recargar
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task._id === editingId ? normalizedTask : task
        )
      );

      setEditingId(null);
      setEditingTitulo("");
      setEditingDescripcion("");
    } catch (err) {
      setError("Error al actualizar la tarea. Por favor, intenta de nuevo.");
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingTitulo("");
    setEditingDescripcion("");
  };

  const handleLogout = () => {
    // Limpiar datos de localStorage
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");

    // Redirigir o recargar la página
    window.location.href = "/login"; // O usar tu sistema de routing
  };

  const clearError = () => setError(null);

  const completedTasks = tasks.filter((task) => task.completado).length;
  const totalTasks = tasks.length;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-blue-600 mr-3" />
        <span className="text-lg text-gray-600">Cargando tareas...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white min-h-screen">
      {/* Header con logout */}
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Dashboard de Tareas 📝
          </h1>
          <p className="text-gray-600">
            Gestiona tus tareas de manera eficiente
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
          title="Cerrar sesión"
        >
          <LogOut size={20} />
          <span className="hidden sm:inline">Cerrar sesión</span>
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start justify-between">
          <div className="flex items-start">
            <AlertCircle
              className="text-red-500 mr-3 mt-0.5 flex-shrink-0"
              size={20}
            />
            <div>
              <p className="text-red-800 font-medium">Error</p>
              <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
          </div>
          <button
            onClick={clearError}
            className="text-red-500 hover:text-red-700"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Formulario para nueva tarea */}
      <div className="mb-8 bg-gray-50 p-6 rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Agregar nueva tarea
        </h2>
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={newTitulo}
            onChange={(e) => setNewTitulo(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && !actionLoading && anadirTarea()}
            placeholder="Título de la tarea"
            disabled={actionLoading === "create"}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
          <textarea
            value={newDescripcion}
            onChange={(e) => setNewDescripcion(e.target.value)}
            placeholder="Descripción (opcional)"
            rows={2}
            disabled={actionLoading === "create"}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 resize-none"
          />
          <button
            onClick={anadirTarea}
            disabled={!newTitulo.trim() || actionLoading === "create"}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {actionLoading === "create" ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Plus size={20} />
            )}
            {actionLoading === "create" ? "Creando..." : "Agregar"}
          </button>
        </div>
      </div>

      {/* Lista de tareas */}
      <div className="space-y-3">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Mis Tareas ({tasks.length})
        </h2>

        {tasks.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-6xl mb-4">📝</div>
            <p className="text-xl">No tienes tareas pendientes</p>
            <p className="text-sm mt-2">
              ¡Agrega una nueva tarea para comenzar!
            </p>
          </div>
        ) : (
          tasks
            .map((task) => {
              // Validación adicional para evitar errores de renderizado
              if (!task || !task._id) {
                console.error("Tarea sin _id encontrada:", task);
                return null;
              }

              return (
                <div
                  key={task._id}
                  className={`p-4 border rounded-lg transition-all duration-200 ${
                    task.completado
                      ? "bg-green-50 border-green-200"
                      : "bg-white border-gray-200 hover:border-gray-300"
                  } ${actionLoading?.includes(task._id) ? "opacity-60" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    {/* Checkbox */}
                    <button
                      onClick={() => toggleComplete(task._id)}
                      disabled={actionLoading?.includes(task._id)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-200 disabled:cursor-not-allowed mt-1 flex-shrink-0 ${
                        task.completado
                          ? "bg-green-500 border-green-500 text-white"
                          : "border-gray-300 hover:border-green-400"
                      }`}
                    >
                      {actionLoading === `toggle-${task._id}` ? (
                        <Loader2 className="animate-spin" size={14} />
                      ) : task.completado ? (
                        <Check size={16} />
                      ) : null}
                    </button>

                    {/* Contenido */}
                    <div className="flex-1 min-w-0">
                      {editingId === task._id ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={editingTitulo}
                            onChange={(e) => setEditingTitulo(e.target.value)}
                            onKeyPress={(e) => e.key === "Enter" && saveEdit()}
                            disabled={actionLoading === `edit-${task._id}`}
                            placeholder="Título de la tarea"
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                            autoFocus
                          />
                          <textarea
                            value={editingDescripcion}
                            onChange={(e) =>
                              setEditingDescripcion(e.target.value)
                            }
                            disabled={actionLoading === `edit-${task._id}`}
                            placeholder="Descripción (opcional)"
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 resize-none"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={saveEdit}
                              disabled={
                                actionLoading === `edit-${task._id}` ||
                                !editingTitulo.trim()
                              }
                              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors duration-200 disabled:bg-gray-400 flex items-center gap-1"
                            >
                              {actionLoading === `edit-${task._id}` ? (
                                <Loader2 className="animate-spin" size={16} />
                              ) : (
                                <Save size={16} />
                              )}
                              Guardar
                            </button>
                            <button
                              onClick={cancelEdit}
                              disabled={actionLoading === `edit-${task._id}`}
                              className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-400 flex items-center gap-1"
                            >
                              <X size={16} />
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <h3
                            className={`text-lg font-medium ${task.completado ? "text-green-700 line-through" : "text-gray-800"}`}
                          >
                            {task.titulo || "Sin título"}
                          </h3>
                          {task.descripcion && (
                            <p
                              className={`text-sm mt-1 ${task.completado ? "text-green-600 line-through" : "text-gray-600"}`}
                            >
                              {task.descripcion}
                            </p>
                          )}
                          <p className="text-xs text-gray-400 mt-2">
                            Creado:{" "}
                            {new Date(task.creado).toLocaleDateString("es-ES", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Botones */}
                    {editingId !== task._id && (
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => startEdit(task)}
                          disabled={actionLoading?.includes(task._id)}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Editar tarea"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => deleteTask(task._id)}
                          disabled={actionLoading?.includes(task._id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Eliminar tarea"
                        >
                          {actionLoading === `delete-${task._id}` ? (
                            <Loader2 className="animate-spin" size={18} />
                          ) : (
                            <Trash2 size={18} />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
            .filter(Boolean) // Filtrar elementos null
        )}
      </div>

      {/* Estadísticas */}
      {tasks.length >= 0 && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-600">{totalTasks}</div>
            <div className="text-blue-800">Total de tareas</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-600">
              {completedTasks}
            </div>
            <div className="text-green-800">Completadas</div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-orange-600">
              {totalTasks - completedTasks}
            </div>
            <div className="text-orange-800">Pendientes</div>
          </div>
        </div>
      )}
    </div>
  );
}
