import React, { useState, useEffect } from 'react';
import type { Employee, EmployeeType } from '../types/Employee'; // Ajustá la ruta de importación según tu carpeta

// Interfaz para el JSON de los bonos que viene de Java
interface BonusResponse {
  id: number;
  employeeId: number;
  amount: number;
  bonusType: string;
  period: string;
}

export const AdminDashboard = () => {
  // Guardamos la lista con el tipo estricto de tu interfaz Employee
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [bonusList, setBonusList] = useState<BonusResponse[]>([]);
  const [isLoadingBonus, setIsLoadingBonus] = useState(false);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);

  // CARGA INICIAL: Traer la nómina real del backend de Java
  useEffect(() => {
    fetch('http://localhost:8080/api/employees')
      .then(res => {
        if (!res.ok) throw new Error("Error al recuperar empleados");
        return res.json();
      })
      .then((data: Employee[]) => {
        setEmployees(data);
        console.log(employees)
        setIsLoadingEmployees(false);
      })
      .catch(err => {
        console.error("Error cargando empleados:", err);
        setIsLoadingEmployees(false);
      });
  }, []);

  // CONEXIÓN API: Obtener/Calcular bonos del empleado seleccionado
  const handleFetchBonus = async () => {
    console.log(selectedEmpId)
    if (!selectedEmpId) {
      alert("Por favor, seleccioná un empleado de la lista");
      return;
    }

    setIsLoadingBonus(true);
    setBonusList([]); 
    
    try {
      const response = await fetch(`http://localhost:8080/api/employees/${selectedEmpId}/bonus`, {
        method: 'GET', 
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (!response.ok) throw new Error("Error al procesar bonos");
      
      const data: BonusResponse[] = await response.json();
      setBonusList(data);
    } catch (err) {
      console.error(err);
      alert("No se pudieron cargar los bonos de este empleado");
    } finally {
      setIsLoadingBonus(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-8">
      <h2 className="text-2xl font-bold text-gray-800">Panel de Administración</h2>

      {/* Sección de Control de Nómina */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-4">
        <h3 className="font-semibold text-gray-700 border-b pb-2">⚙️ Acciones de Nómina y Vacaciones</h3>
        
        <div className="flex flex-col gap-3">
          {/* CONTROL VERTICAL: Desplegable adaptado a tus tipos */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase">Seleccionar Colaborador</label>
            {isLoadingEmployees ? (
              <p className="text-sm text-gray-400 italic animate-pulse">Cargando lista de empleados...</p>
            ) : (
              <select
                value={selectedEmpId}
                onChange={e => {
                  setSelectedEmpId(e.target.value);
                  setBonusList([]); // Limpia la cascada de bonos si cambia de selección
                }}
                className="p-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer"
              >
                <option value="">-- Elegí un empleado de la nómina --</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.lastName}, {emp.firstName}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Botonera de acción vertical */}
          <div className="flex flex-col gap-2 mt-2">
            <button
              onClick={handleFetchBonus}
              disabled={isLoadingBonus || !selectedEmpId}
              className="w-full bg-emerald-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {isLoadingBonus ? 'Consultando...' : 'Calcular e Historial de Bonos'}
            </button>
          
          </div>
        </div>

        {/* RECOLECCIÓN VERTICAL: Renderizado dinámico del historial de bonos */}
        {bonusList.length > 0 && (
          <div className="mt-4 flex flex-col gap-3 border-t pt-4">
            <h4 className="text-sm font-bold text-gray-600 uppercase tracking-wider">
              Historial de Bonos
            </h4>
            
            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
              {bonusList.map(bonus => (
                <div 
                  key={bonus.id} 
                  className="flex flex-col bg-slate-50 border border-slate-200 rounded-lg p-3 gap-1 hover:border-slate-300 transition-all shadow-sm"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                      📅 Período: {bonus.period}
                    </span>
                    <span className="text-sm font-black text-emerald-700">
                      ${bonus.amount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Tipo: <strong className="text-slate-700">{bonus.bonusType}</strong></span>
                    <span>ID Bono: #{bonus.id}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};