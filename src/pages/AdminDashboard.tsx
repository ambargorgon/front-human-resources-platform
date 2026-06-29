import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { employeeApi } from "../api/employeeApi";
import type { Employee } from "../types/Employee";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    employeeApi.getEmployees()
      .then(setEmployees)
      .finally(() => setLoading(false));
  }, []);

  const currentMonth = new Date().toISOString().slice(0, 7); // "YYYY-MM"

  const fullTime = employees.filter((e) => e.employeeType === "FULL_TIME").length;
  const partTime = employees.filter((e) => e.employeeType === "PART_TIME").length;
  const contractor = employees.filter((e) => e.employeeType === "CONTRACTOR").length;
  const newHires = employees.filter((e) => e.hireDate?.startsWith(currentMonth)).length;

  const stats = [
    {
      title: "Empleados Activos",
      value: loading ? "—" : employees.length,
      icon: "👥",
      color: "text-blue-600",
    },
    {
      title: "Full Time",
      value: loading ? "—" : fullTime,
      icon: "💼",
      color: "text-indigo-600",
    },
    {
      title: "Part Time",
      value: loading ? "—" : partTime,
      icon: "🕐",
      color: "text-emerald-600",
    },
    {
      title: "Contractors",
      value: loading ? "—" : contractor,
      icon: "📋",
      color: "text-amber-600",
    },
    {
      title: "Nuevos Ingresos",
      value: loading ? "—" : newHires,
      icon: "🆕",
      color: "text-purple-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Bienvenido al Panel de Recursos Humanos
        </h1>
        <p className="text-slate-500 mt-2">
          Consultá rápidamente el estado general de la organización.
        </p>
      </div>

      {/* Tarjetas */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
                {stat.title}
              </h3>
              <span className="text-3xl">{stat.icon}</span>
            </div>
            <p className={`mt-5 text-4xl font-bold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Resumen */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">
          Resumen del día
        </h2>
        {loading ? (
          <p className="text-slate-400 animate-pulse">Cargando datos...</p>
        ) : (
          <div className="space-y-3 text-slate-600">
            <p>
              👥 La empresa cuenta con <strong>{employees.length} empleados activos</strong>:
              {" "}{fullTime} full time, {partTime} part time y {contractor} contractors.
            </p>
            {newHires > 0 && (
              <p>
                🆕 Este mes ingresaron <strong>{newHires} {newHires === 1 ? "empleado nuevo" : "empleados nuevos"}</strong>.
              </p>
            )}
            {newHires === 0 && (
              <p>
                📅 No hubo nuevos ingresos este mes.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Accesos rápidos */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">
          Accesos rápidos
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => navigate("/employees")}
            className="rounded-lg bg-blue-600 text-white py-3 font-medium hover:bg-blue-700 transition-colors"
          >
            Empleados
          </button>
          <button
            onClick={() => navigate("/vacations-control")}
            className="rounded-lg bg-emerald-600 text-white py-3 font-medium hover:bg-emerald-700 transition-colors"
          >
            Vacaciones
          </button>
          <button
            onClick={() => navigate("/payroll")}
            className="rounded-lg bg-amber-500 text-white py-3 font-medium hover:bg-amber-600 transition-colors"
          >
            Liquidaciones
          </button>
          <button
            onClick={() => navigate("/training")}
            className="rounded-lg bg-purple-600 text-white py-3 font-medium hover:bg-purple-700 transition-colors"
          >
            Capacitaciones
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
