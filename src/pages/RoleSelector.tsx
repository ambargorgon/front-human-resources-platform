import React from 'react';

interface RoleSelectorProps {
  onSelectRole: (role: string) => void;
}

export const RoleSelector: React.FC<RoleSelectorProps> = ({ onSelectRole }) => {
  return (
    <div className="max-w-sm mx-auto my-20 bg-white p-6 rounded-xl shadow-lg border text-center flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-black text-slate-800">Simulador de Accesos</h2>
        <p className="text-xs text-gray-400 mt-1">Seleccioná un perfil para ingresar al sistema de RRHH</p>
      </div>
      <div className="flex flex-col gap-3">
        <button onClick={() => onSelectRole('ADMIN')} className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 shadow-sm">Ingresar como Administrador</button>
        <button onClick={() => onSelectRole('EMPLOYEE')} className="w-full bg-emerald-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700 shadow-sm">Ingresar como Empleado</button>
        <button onClick={() => onSelectRole('GUEST')} className="w-full bg-slate-700 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-slate-800 shadow-sm">Ingresar como Invitado (Subir CV)</button>
      </div>
    </div>
  );
};