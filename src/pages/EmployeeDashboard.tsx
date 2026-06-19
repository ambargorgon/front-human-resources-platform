import { useEffect, useState } from 'react';

export const EmployeeDashboard = () => {
  const [myVacations, setMyVacations] = useState([]);
  const mockEmployeeId = "1";

  useEffect(() => {
    fetch(`AQUÍ_VA_TU_LINK_DE_JAVA/api/employees/${mockEmployeeId}/vacations`)
      .then(res => res.json())
      .then(data => setMyVacations(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <h2 className="text-2xl font-bold text-gray-800">Panel del Empleado</h2>
      

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-4">
        <h3 className="font-semibold text-gray-700 border-b pb-2">✈️ Mis Solicitudes de Vacaciones</h3>
        <div className="flex flex-col gap-2">
          {myVacations.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No tenés solicitudes registradas actualmente.</p>
          ) : (
            myVacations.map((v: any, i) => (
              <div key={i} className="p-3 bg-gray-50 rounded-lg text-sm border flex justify-between">
                <span>Período solicitado</span>
                <span className="font-bold text-amber-600">Pendiente</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};