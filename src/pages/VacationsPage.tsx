import { useEffect, useMemo, useState } from "react";
import { employeeApi } from "../api/employeeApi";
import { vacationApi } from "../api/vacationApi";
import type { Employee } from "../types/Employee";
import type { VacationRequest, VacationStatus, CreateVacationRequest } from "../types/Vacation";

const initialForm: CreateVacationRequest = {
  startDate: "",
  endDate: "",
  reason: "",
};

const VacationPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const [vacations, setVacations] = useState<VacationRequest[]>([]);
  const [loadingVacations, setLoadingVacations] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<CreateVacationRequest>(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    employeeApi.getEmployees().then(setEmployees);
  }, []);

  const filtered = useMemo(() =>
    employees.filter((emp) =>
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(search.toLowerCase())
    ),
    [employees, search]
  );

  const handleSelectEmployee = (emp: Employee) => {
    setSelectedEmployee(emp);
    setVacations([]);
    setLoadingVacations(true);
    vacationApi
      .getByEmployee(emp.id)
      .then(setVacations)
      .finally(() => setLoadingVacations(false));
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    setSaving(true);
    setFormError("");
    try {
      const created = await vacationApi.create(selectedEmployee.id, form);
      setVacations((prev) => [...prev, created]);
      setIsModalOpen(false);
      setForm(initialForm);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Error al solicitar vacaciones");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Gestión de Vacaciones</h1>
        <p className="text-gray-500 mt-2">
          Historial y solicitud de días libres por empleado.
        </p>
      </div>

      <div className="grid xl:grid-cols-3 gap-6">

        {/* Lista de empleados */}
        <div className="xl:col-span-2 bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="p-4 border-b flex gap-3 items-center justify-between">
            <input
              className="border rounded-lg px-4 py-2 text-sm w-72 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Buscar empleado..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              onClick={() => employeeApi.getEmployees().then(setEmployees)}
              className="text-sm border px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors text-slate-600"
              title="Recargar lista"
            >
              ↻ Recargar
            </button>
          </div>

          <table className="w-full">
            <thead className="bg-slate-100">
              <tr>
                <th className="text-left p-4 text-sm font-semibold text-slate-600">Empleado</th>
                <th className="text-left text-sm font-semibold text-slate-600">Tipo</th>
                <th className="text-left text-sm font-semibold text-slate-600">Días disponibles</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((emp) => (
                <tr
                  key={emp.id}
                  onClick={() => handleSelectEmployee(emp)}
                  className={`border-t cursor-pointer transition-colors ${
                    selectedEmployee?.id === emp.id
                      ? "bg-blue-50"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <td className="p-4">
                    <p className="font-medium text-slate-800">
                      {emp.lastName}, {emp.firstName}
                    </p>
                    <p className="text-xs text-slate-400">{emp.email}</p>
                  </td>
                  <td className="text-sm text-slate-600">{translateType(emp.employeeType)}</td>
                  <td className="text-sm font-semibold text-indigo-600">{emp.vacationDays} días</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Panel lateral */}
        <div className="bg-white rounded-xl border shadow-sm p-6 flex flex-col gap-4">
          {selectedEmployee ? (
            <>
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {selectedEmployee.firstName} {selectedEmployee.lastName}
                </h2>
                <p className="text-sm text-slate-400">{selectedEmployee.email}</p>
              </div>

              <div className="text-sm space-y-1 border-b pb-4">
                <Row label="Tipo" value={translateType(selectedEmployee.employeeType)} />
                <Row label="Días disponibles" value={`${selectedEmployee.vacationDays} días`} />
              </div>

              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-700">Solicitudes</h3>
                <button
                  onClick={() => { setIsModalOpen(true); setFormError(""); setForm(initialForm); }}
                  className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  + Nueva solicitud
                </button>
              </div>

              {loadingVacations ? (
                <p className="text-sm text-gray-400 animate-pulse">Cargando...</p>
              ) : vacations.length === 0 ? (
                <p className="text-sm text-gray-400">Sin solicitudes registradas.</p>
              ) : (
                <ul className="space-y-3">
                  {vacations.map((v) => (
                    <li key={v.id} className="border rounded-xl p-3 text-sm space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-slate-700">
                          {v.startDate} → {v.endDate}
                        </span>
                        <StatusBadge status={v.status} />
                      </div>
                      <p className="text-slate-500">{v.requestedDays} días · {v.reason}</p>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm">
                Seleccioná un empleado para ver sus solicitudes de vacaciones.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal: nueva solicitud */}
      {isModalOpen && selectedEmployee && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border w-full max-w-md overflow-hidden">
            <div className="p-5 border-b bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">
                Nueva Solicitud — {selectedEmployee.firstName} {selectedEmployee.lastName}
              </h2>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Fecha inicio</label>
                  <input
                    required
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleFormChange}
                    className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Fecha fin</label>
                  <input
                    required
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleFormChange}
                    className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Motivo</label>
                <input
                  required
                  name="reason"
                  value={form.reason}
                  onChange={handleFormChange}
                  className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>

              {formError && (
                <p className="text-xs text-red-600">{formError}</p>
              )}

              <div className="pt-4 border-t flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm border font-medium rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 font-medium text-white rounded-xl shadow-sm transition-colors disabled:opacity-50"
                >
                  {saving ? "Enviando..." : "Solicitar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-400">{label}</span>
      <span className="font-semibold text-slate-700">{value}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: VacationStatus }) {
  const styles: Record<VacationStatus, string> = {
    APPROVED: "bg-green-100 text-green-700",
    PENDING: "bg-yellow-100 text-yellow-700",
    REJECTED: "bg-red-100 text-red-700",
  };
  const labels: Record<VacationStatus, string> = {
    APPROVED: "Aprobada",
    PENDING: "Pendiente",
    REJECTED: "Rechazada",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function translateType(type: string) {
  switch (type) {
    case "FULL_TIME": return "Full Time";
    case "PART_TIME": return "Part Time";
    case "CONTRACTOR": return "Contractor";
    default: return type;
  }
}

export default VacationPage;
