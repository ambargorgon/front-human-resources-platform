import { useEffect, useState, useMemo } from "react";
import { employeeApi } from "../api/employeeApi";
import type { Employee, CreateEmployeeRequest, UpdateEmployeeRequest, EmployeeTypeKind } from "../types/Employee";

const initialCreateForm: CreateEmployeeRequest = {
  firstName: "",
  lastName: "",
  email: "",
  hireDate: new Date().toISOString().split("T")[0],
  employeeType: "FULL_TIME",
  position: "",
  department: "",
  baseSalary: 0,
};

const EmployeesPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [createForm, setCreateForm] = useState<CreateEmployeeRequest>(initialCreateForm);
  const [updateForm, setUpdateForm] = useState<UpdateEmployeeRequest>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadEmployees = () => {
    return employeeApi.getEmployees().then(setEmployees);
  };

  useEffect(() => {
    loadEmployees().finally(() => setLoading(false));
  }, []);

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
        emp.email.toLowerCase().includes(search.toLowerCase());
      const matchesType = filterType === "ALL" || emp.employeeType === filterType;
      return matchesSearch && matchesType;
    });
  }, [employees, search, filterType]);

  const handleOpenCreate = () => {
    setEditingEmployee(null);
    setCreateForm(initialCreateForm);
    setFormError("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setUpdateForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      baseSalary: emp.baseSalary,
      vacationDays: emp.vacationDays,
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleDeactivate = async (id: number) => {
    try {
      await employeeApi.deactivateEmployee(id);
      await loadEmployees();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al desactivar el empleado");
    }
  };

  const handleCreateChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setCreateForm((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleUpdateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setUpdateForm((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editingEmployee) {
        await employeeApi.updateEmployee(editingEmployee.id, updateForm);
      } else {
        await employeeApi.createEmployee(createForm);
      }
      await loadEmployees();
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-gray-500 animate-pulse">Cargando empleados...</p>;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 p-2">

      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b pb-5 gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Directorio de Personal</h1>
          <p className="text-sm text-slate-500 mt-1">
            Total: <span className="font-semibold text-slate-700">{employees.length}</span> empleados registrados.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2.5 rounded-xl text-sm shadow-sm transition-all"
        >
          + Registrar Nuevo Empleado
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-slate-50 border rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <input
            className="w-full bg-white border border-slate-200 rounded-xl pl-4 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Buscar por nombre o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto">
          {(["ALL", "FULL_TIME", "PART_TIME", "CONTRACTOR"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                filterType === type
                  ? "bg-slate-900 text-white"
                  : "bg-white border text-slate-600 hover:bg-slate-100"
              }`}
            >
              {type === "ALL" ? "Todos" : translateType(type)}
            </button>
          ))}
        </div>
      </div>

      {/* Grid de tarjetas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEmployees.map((emp) => (
          <div
            key={emp.id}
            className={`bg-white rounded-2xl border transition-all duration-200 p-5 flex flex-col justify-between relative ${
              emp.active
                ? "border-slate-200 shadow-sm hover:shadow-md"
                : "border-slate-100 bg-slate-50/50 opacity-75"
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm">
                {emp.firstName[0]}{emp.lastName[0]}
              </div>
              {emp.active ? (
                <button
                  onClick={() => handleDeactivate(emp.id)}
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide bg-emerald-50 text-emerald-700 hover:bg-rose-100 hover:text-rose-700 transition-colors"
                  title="Click para desactivar"
                >
                  ● ACTIVO
                </button>
              ) : (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide bg-rose-50 text-rose-700">
                  ○ INACTIVO
                </span>
              )}
            </div>

            <div className="space-y-1">
              <h3 className="font-bold text-slate-800 text-base">
                {emp.firstName} {emp.lastName}
              </h3>
              <p className="text-xs text-slate-400 font-mono">{emp.email}</p>
              {emp.position && (
                <p className="text-xs text-slate-500">{emp.position} · {emp.department}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-y-3 gap-x-2 border-t border-b border-dashed my-4 py-3 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Contrato</span>
                <span className="font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                  {translateType(emp.employeeType)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Ingreso</span>
                <span className="font-medium text-slate-600 font-mono">{emp.hireDate}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Sueldo Base</span>
                <span className="font-bold text-slate-800">{formatCurrency(emp.baseSalary)}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Días Vacaciones</span>
                <span className="font-bold text-indigo-600">{emp.vacationDays} días</span>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => handleOpenEdit(emp)}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-900 border border-indigo-100 hover:border-indigo-200 bg-indigo-50/30 px-3 py-1.5 rounded-lg w-full text-center transition-colors"
              >
                Editar Perfil
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal ABM */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border w-full max-w-md overflow-hidden">
            <div className="p-5 border-b bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">
                {editingEmployee ? "Modificar Datos del Empleado" : "Registrar Nuevo Empleado"}
              </h2>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              {editingEmployee ? (
                /* Formulario de edición — solo campos editables por el backend */
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Nombre</label>
                      <input
                        required
                        name="firstName"
                        value={updateForm.firstName ?? ""}
                        onChange={handleUpdateChange}
                        className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Apellido</label>
                      <input
                        required
                        name="lastName"
                        value={updateForm.lastName ?? ""}
                        onChange={handleUpdateChange}
                        className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Sueldo Base ($)</label>
                      <input
                        required
                        type="number"
                        step="0.01"
                        name="baseSalary"
                        value={updateForm.baseSalary ?? ""}
                        onChange={handleUpdateChange}
                        className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Días de Vacaciones</label>
                      <input
                        required
                        type="number"
                        name="vacationDays"
                        value={updateForm.vacationDays ?? ""}
                        onChange={handleUpdateChange}
                        className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>
                </>
              ) : (
                /* Formulario de alta */
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Nombre</label>
                      <input
                        required
                        name="firstName"
                        value={createForm.firstName}
                        onChange={handleCreateChange}
                        className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Apellido</label>
                      <input
                        required
                        name="lastName"
                        value={createForm.lastName}
                        onChange={handleCreateChange}
                        className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">Email Institucional</label>
                    <input
                      required
                      type="email"
                      name="email"
                      value={createForm.email}
                      onChange={handleCreateChange}
                      className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Fecha de Ingreso</label>
                      <input
                        required
                        type="date"
                        name="hireDate"
                        value={createForm.hireDate}
                        onChange={handleCreateChange}
                        className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Tipo de Contrato</label>
                      <select
                        name="employeeType"
                        value={createForm.employeeType}
                        onChange={handleCreateChange}
                        className="w-full border rounded-xl p-2 text-sm bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                      >
                        <option value="FULL_TIME">Full Time</option>
                        <option value="PART_TIME">Part Time</option>
                        <option value="CONTRACTOR">Contractor</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Puesto</label>
                      <input
                        required
                        name="position"
                        value={createForm.position}
                        onChange={handleCreateChange}
                        className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Departamento</label>
                      <input
                        required
                        name="department"
                        value={createForm.department}
                        onChange={handleCreateChange}
                        className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">Sueldo Base ($)</label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      name="baseSalary"
                      value={createForm.baseSalary || ""}
                      onChange={handleCreateChange}
                      className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </>
              )}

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
                  className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 font-medium text-white rounded-xl shadow-sm transition-colors disabled:opacity-50"
                >
                  {saving ? "Guardando..." : "Guardar Cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

function translateType(type: EmployeeTypeKind) {
  switch (type) {
    case "FULL_TIME": return "Full Time";
    case "PART_TIME": return "Part Time";
    case "CONTRACTOR": return "Contractor";
    default: return type;
  }
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(value);
}

export default EmployeesPage;
