import { useEffect, useMemo, useState } from "react";
import { employeeApi } from "../api/employeeApi";
import type { Employee } from "../types/Employee";

type VacationStatus = 
  | "PENDING" 
  | "APPROVED" 
  | "REJECTED";

interface VacationRequest {
  employeeId: number;
  startDate: string;
  endDate: string;
  daysRequested: number;
  status: VacationStatus;
}

// Mock de datos local simulando el "backend simple"
const vacationData: VacationRequest[] = [
  {
    employeeId: 1,
    startDate: "2026-07-10",
    endDate: "2026-07-25",
    daysRequested: 15,
    status: "APPROVED",
  },
  {
    employeeId: 2,
    startDate: "2026-08-01",
    endDate: "2026-08-07",
    daysRequested: 7,
    status: "PENDING",
  },
  {
    employeeId: 3,
    startDate: "2026-12-20",
    endDate: "2026-01-05",
    daysRequested: 14,
    status: "PENDING",
  },
  {
    employeeId: 4,
    startDate: "2026-05-01",
    endDate: "2026-05-10",
    daysRequested: 9,
    status: "REJECTED",
  },
];

const VacationPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  useEffect(() => {
    employeeApi.getEmployees().then(setEmployees);
  }, []);

  const rows = useMemo(() => {
    return employees.map((employee) => {
      // Buscamos si el empleado tiene una solicitud activa o mockeada
      const vacation = vacationData.find(
        (v) => v.employeeId === employee.id
      ) || {
        startDate: "--",
        endDate: "--",
        daysRequested: 0,
        status: "PENDING" as VacationStatus,
      };

      return {
        employee,
        ...vacation,
      };
    });
  }, [employees]);

  const filtered = rows.filter((row) =>
    `${row.employee.firstName} ${row.employee.lastName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Métricas para las tarjetas de arriba
  const totalRequests = rows.filter(r => r.daysRequested > 0).length;
  const pending = rows.filter(r => r.status === "PENDING" && r.daysRequested > 0).length;
  const approved = rows.filter(r => r.status === "APPROVED").length;
  const rejected = rows.filter(r => r.status === "REJECTED").length;

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-3xl font-bold">Gestión de Vacaciones</h1>
        <p className="text-gray-500 mt-2">
          Historial, aprobación y control de días libres solicitados por el personal.
        </p>
      </div>

      {/* Grid de Métricas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Card title="Total Solicitudes" value={totalRequests} />
        <Card title="Pendientes" value={pending} />
        <Card title="Aprobadas" value={approved} />
        <Card title="Rechazadas" value={rejected} />
      </div>

      {/* Barra de Herramientas */}
      <div className="flex justify-between">
        <input
          className="border rounded-lg px-4 py-2 w-80"
          placeholder="Buscar empleado..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button className="bg-blue-600 text-white px-5 rounded-lg hover:bg-blue-700 transition-colors">
          Nueva Solicitud
        </button>
      </div>

      {/* Contenedor Principal (Tabla + Detalle) */}
      <div className="grid xl:grid-cols-3 gap-6">
        
        {/* Tabla de solicitudes */}
        <div className="xl:col-span-2 bg-white rounded-xl border shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-100">
              <tr>
                <th className="text-left p-4">Empleado</th>
                <th className="text-left">Desde</th>
                <th className="text-left">Hasta</th>
                <th className="text-left">Días</th>
                <th className="text-left">Estado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr
                  key={row.employee.id}
                  onClick={() => setSelectedRequest(row)}
                  className="border-t hover:bg-slate-50 cursor-pointer"
                >
                  <td className="p-4 font-medium">
                    {row.employee.lastName}, {row.employee.firstName}
                  </td>
                  <td>{row.startDate}</td>
                  <td>{row.endDate}</td>
                  <td>{row.daysRequested > 0 ? `${row.daysRequested} días` : "--"}</td>
                  <td>
                    {row.daysRequested > 0 ? (
                      <StatusBadge status={row.status} />
                    ) : (
                      <span className="text-xs text-gray-400 italic">Sin solicitudes</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Panel lateral de Detalle */}
        <div className="bg-white rounded-xl border shadow-sm p-6 h-fit">
          {selectedRequest ? (
            <>
              <h2 className="text-2xl font-bold">
                {selectedRequest.employee.firstName} {selectedRequest.employee.lastName}
              </h2>
              <p className="text-gray-500">{selectedRequest.employee.email}</p>

              <div className="mt-6 space-y-3">
                <Info label="Puesto / Tipo" value={selectedRequest.employee.employeeType || "Regular"} />
                <Info label="Fecha Inicio" value={selectedRequest.startDate} />
                <Info label="Fecha Fin" value={selectedRequest.endDate} />
                <Info label="Días Solicitados" value={selectedRequest.daysRequested > 0 ? `${selectedRequest.daysRequested} días` : "--"} />
                <Info label="Estado Actual" value={translateStatus(selectedRequest.status)} />
              </div>

              {selectedRequest.daysRequested > 0 && (
                <div className="mt-8 flex flex-col gap-3">
                  <button className="bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors">
                    Aprobar Vacaciones
                  </button>
                  <button className="border border-red-200 text-red-600 py-2 rounded-lg hover:bg-red-50 transition-colors">
                    Rechazar Solicitud
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">Seleccioná un empleado para ver el detalle de su solicitud.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

// Funciones Auxiliares locales (siguiendo tu arquitectura)
function translateStatus(status: VacationStatus) {
  switch (status) {
    case "APPROVED":
      return "Aprobadas";
    case "REJECTED":
      return "Rechazadas";
    case "PENDING":
    default:
      return "Pendiente";
  }
}

function StatusBadge({ status }: { status: VacationStatus }) {
  const styles = {
    APPROVED: "bg-green-100 text-green-700",
    PENDING: "bg-yellow-100 text-yellow-700",
    REJECTED: "bg-red-100 text-red-700",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status]}`}>
      {translateStatus(status)}
    </span>
  );
}

function Card({ title, value }: { title: string; value: number }) {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-5">
      <p className="text-sm text-gray-500">{title}</p>
      <h2 className="text-3xl font-bold mt-3">{value}</h2>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-gray-50 py-1">
      <span className="text-gray-500 text-sm">{label}</span>
      <span className="font-semibold text-sm">{value}</span>
    </div>
  );
}

export default VacationPage;