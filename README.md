# 🎨 Frontend - Gestor de Tareas (React + TypeScript + Vite)

Este es el **frontend** de la aplicación de gestión de usuarios y tareas, que consume la API backend desarrollada en **Express + MongoDB + JWT**.  
Está construido con **React + TypeScript** y empaquetado con **Vite** para un rendimiento óptimo.
El backend esta en el siguiente repositorio: [Repo Backend](https://github.com/calventeramirez/tareasBackend)

---

## 🚀 Tecnologías principales

- [React](https://react.dev/) (con hooks y context API)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [React Router](https://reactrouter.com/) (rutas protegidas y públicas)
- [Context API](https://react.dev/reference/react/useContext) para autenticación
- Fetch API para comunicación con el backend

---

## 📂 Estructura de carpetas
```
app/
├── components/
│ └── Auth/
│    ├── Dashboard.tsx # Panel principal tras login
│    ├── LoginForm.tsx # Formulario de inicio de sesión
│    ├── PrivateRoute.tsx # Rutas protegidas por JWT
│    └── RegisterForm.tsx # Formulario de registro de usuarios
│
├── context/
│ └── AuthContext.tsx # Contexto global de autenticación
│
├── routes/
│ ├── dashboard.tsx # Ruta del panel de usuario
│ ├── index.tsx # Ruta inicial / landing
│ ├── login.tsx # Ruta de login
│ └── register.tsx # Ruta de registro
│
├── services/
│ └── api.ts # Lógica de conexión al backend (fetch)
│
├── types/
│ ├── api.ts # Tipado de llamadas a la API
│ ├── auth.ts # Tipos de usuario y autenticación
│ ├── tareas.ts # Tipos para tareas
│ ├── root.tsx # Tipos raíz de la aplicación
│ └── routes.ts # Tipos de rutas
│
├── app.css # Estilos principales
└── app.tsx # Punto de entrada de la aplicación React
```

## ⚙️ Instalación y uso

1. Clona el repositorio:
```bash
git clone https://github.com/calventeramirez/tareasFrontend.git
cd tareasFrontend
```

2. Instala dependencias:
```bash
npm install
```

3. Inicia el servidor de desarrollo:
```bash
npm run dev
```


4. Compila para producción:
```bash
npm run build
```

## 🔑 Flujo de autenticación

- El usuario se registra o inicia sesión con email y contraseña.

- Se recibe un JWT desde el backend.

- El token se guarda en localStorage (manejado por AuthContext).

- Las rutas privadas (/dashboard) usan PrivateRoute para verificar el token.

- Si el token es inválido o expira, el usuario es redirigido a /login.

## 🛠️ Scripts disponibles

- npm run dev → Ejecuta la app en modo desarrollo (http://localhost:5173)

- npm run build → Construye la aplicación para producción

- npm run preview → Sirve la app construida para pruebas locales

## 📦 Consumo de API

El archivo services/api.ts centraliza las llamadas a la API backend.
Actualmente maneja:

- Auth

   - login(email, password)

   - registrar(email, password)


- Tareas

    - cargarTareas()

    - anadirTarea()

    - deleteTask(id)

  - toggleComplete(id)


## 📄 Licencia

Este frontend está bajo licencia MIT con atribución obligatoria.
Cualquier redistribución o uso público debe incluir créditos al autor original.