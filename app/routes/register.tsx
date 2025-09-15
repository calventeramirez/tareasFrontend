// app/routes/register.tsx
import React from 'react';
import type { JSX } from 'react';
import { Navigate } from 'react-router';
import type { Route } from './+types/register';
import { useAuth } from '../context/AuthContext';
import RegisterForm from '../components/Auth/RegisterForm';

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Registro - Tareas" },
    { name: "description", content: "Crea tu cuenta nueva" },
  ];
}

export default function Register(): JSX.Element {
  const { usuario, loading } = useAuth();

  // Si ya está autenticado, redirigir al dashboard
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (usuario) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <RegisterForm />
    </div>
  );
}