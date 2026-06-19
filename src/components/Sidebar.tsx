import React from 'react';
import { NavLink } from 'react-router-dom';

// 1. Definimos la estructura del array que le vamos a pasar
export interface NavItem {
  name: string;
  path: string;
}

interface SidebarProps {
  role: string;
  items: NavItem[]; // Recibimos el array dinámico
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ role, items, onLogout }) => {
  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col justify-between p-6 shadow-xl h-screen sticky top-0">
      {/* Contenedor de Opciones Verticales */}
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-xl font-black tracking-wider text-blue-400">HRPlatform</h1>
          <span className="text-xs text-slate-400 font-mono uppercase tracking-widest">{role} Panel</span>
        </div>

        <nav className="flex flex-col gap-3">
          {/* 2. Mapeamos el array para renderizar los enlaces dinámicamente */}
          {items.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) =>
                `text-left py-2.5 px-4 rounded-lg text-sm transition-all ${
                  isActive
                    ? 'bg-slate-800 text-blue-300 font-medium' // Estilo si estás en esta ruta
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white' // Estilo normal
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      <button 
        onClick={onLogout}
        className="w-full bg-red-900/40 hover:bg-red-600 text-red-200 hover:text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors border border-red-700/50 mt-auto"
      >
        Cerrar Sesión
      </button>
    </aside>
  );
};