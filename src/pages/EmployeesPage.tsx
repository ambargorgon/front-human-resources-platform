import { useEffect, useState, useMemo } from "react";
import { employeeApi } from "../api/employeeApi";

type EmployeeType = "FULL_TIME" | "PART_TIME" | "CONTRACTOR";

interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  hireDate: string;
  employeeType: EmployeeType;
  baseSalary: number;
  vacationDays: number;
  active: boolean;
}

const initialFormState: Omit<Employee, "id"> = {
  firstName: "",
  lastName: "",
  email: "",
  hireDate: new Date().toISOString().split("T")[0],
  employeeType: "FULL_TIME",
  baseSalary: 0,
  vacationDays: 14,
  active: true,
};

const EmployeeABMPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("ALL");
  
  // Estados para el Modal (Alta / Modificación)
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Omit<Employee, "id"> | Employee>(initialFormState);

  // Carga inicial simulando tu API
  useEffect(() => {
    employeeApi.getEmployees().then((data) => {
      // Mapeo inicial para asegurar que contenga los nuevos campos requeridos
      const typedData: Employee[] = data.map((emp: any) => ({
        id: emp.id,
        firstName: emp.firstName || "Ana",
        lastName: emp.lastName || "Gomez",
        email: emp.email || "ana.gomez@uda.ar",
        hireDate: emp.hireDate || "2019-03-01",
        employeeType: (emp.employeeType as EmployeeType) || "FULL_TIME",
        baseSalary: emp.baseSalary || 75000.00,
        vacationDays: emp.vacationDays ?? 14,
        active: emp.active ?? true,
      }));
      setEmployees(typedData);
    });
  }, []);

  // Filtrado avanzado (Búsqueda + Tipo de Contrato)
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch = `${emp.firstName} ${emp.lastName}`
        .toLowerCase()
        .includes(search.toLowerCase()) || emp.email.toLowerCase().includes(search.toLowerCase());
      
      const matchesType = filterType === "ALL" || emp.employeeType === filterType;
      
      return matchesSearch && matchesType;
    });
  }, [employees, search, filterType]);

  // Manejadores del ABM
  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData(initialFormState);
    setIsOpenModal(true);
  };

  const handleOpenEdit = (emp: Employee) => {
    setEditingId(emp.id);
    setFormData(emp);
    setIsOpenModal(true);
  };

  const handleToggleActive = (id: number) => {
    setEmployees(prev => 
      prev.map(emp => emp.id === id ? { ...emp, active: !emp.active } : emp)
    );
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId !== null) {
      // Modificación
      setEmployees(prev => 
        prev.map(emp => emp.id === editingId ? { ...(formData as Employee), id: editingId } : emp)
      );
    } else {
      // Alta
      const newEmployee: Employee = {
        ...(formData as Omit<Employee, "id">),
        id: employees.length > 0 ? Math.max(...employees.map(e => e.id)) + 1 : 1,
      };
      setEmployees(prev => [...prev, newEmployee]);
    }
    setIsOpenModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 p-2">
      
      {/* Cabecera Minimalista */}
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

      {/* Barra de Filtros Integrada */}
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
          {["ALL", "FULL_TIME", "PART_TIME", "CONTRACTOR"].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                filterType === type 
                  ? "bg-slate-900 text-white" 
                  : "bg-white border text-slate-600 hover:bg-slate-100"
              }`}
            >
              {type === "ALL" ? "Todos" : translateType(type as EmployeeType)}
            </button>
          ))}
        </div>
      </div>

      {/* Grid de Tarjetas (Nuevo Estilo Visual) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEmployees.map((emp) => (
          <div 
            key={emp.id} 
            className={`bg-white rounded-2xl border transition-all duration-200 p-5 flex flex-col justify-between relative ${
              emp.active ? "border-slate-200 shadow-sm hover:shadow-md" : "border-slate-100 bg-slate-50/50 opacity-75"
            }`}
          >
            {/* badge de Iniciales y Estado */}
            <div className="flex justify-between items-start mb-4">
              <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm">
                {emp.firstName[0]}{emp.lastName[0]}
              </div>
              <button 
                onClick={() => handleToggleActive(emp.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide transition-colors ${
                  emp.active 
                    ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" 
                    : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                }`}
                title="Click para cambiar estado"
              >
                {emp.active ? "● ACTIVO" : "○ INACTIVO"}
              </button>
            </div>

            {/* Información Principal */}
            <div className="space-y-1">
              <h3 className="font-bold text-slate-800 text-base">
                {emp.firstName} {emp.lastName}
              </h3>
              <p className="text-xs text-slate-400 font-mono">{emp.email}</p>
            </div>

            {/* Detalles del Objeto de Negocio */}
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

            {/* Botón de Modificación */}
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

      {/* MODAL DEL ABM (Evita el panel lateral repetitivo de las otras pantallas) */}
      {isOpenModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId !== null ? "Modificar Datos del Empleado" : "Dar de Alta Empleado"}
              </h2>
            </div>
            
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Nombre</label>
                  <input required name="firstName" value={formData.firstName} onChange={handleInputChange} className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Apellido</label>
                  <input required name="lastName" value={formData.lastName} onChange={handleInputChange} className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Email Institucional</label>
                <input required type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Fecha de Ingreso</label>
                  <input required type="date" name="hireDate" value={formData.hireDate} onChange={handleInputChange} className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Tipo de Contrato</label>
                  <select name="employeeType" value={formData.employeeType} onChange={handleInputChange} className="w-full border rounded-xl p-2 text-sm bg-white focus:ring-1 focus:ring-indigo-500 outline-none">
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="CONTRACTOR">Contractor</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Sueldo Base ($)</label>
                  <input required type="number" step="0.01" name="baseSalary" value={formData.baseSalary || ""} onChange={handleInputChange} className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Días de Vacaciones</label>
                  <input required type="number" name="vacationDays" value={formData.vacationDays} onChange={handleInputChange} className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input type="checkbox" id="active" name="active" checked={formData.active} onChange={(e) => setFormData(p => ({...p, active: e.target.checked}))} className="rounded text-indigo-600 focus:ring-indigo-500" />
                <label htmlFor="active" className="text-xs font-semibold text-slate-600 select-none">Empleado activo en el sistema</label>
              </div>

              <div className="pt-4 border-t flex gap-2 justify-end">
                <button type="button" onClick={() => setIsOpenModal(false)} className="px-4 py-2 text-sm border font-medium rounded-xl hover:bg-slate-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 font-medium text-white rounded-xl shadow-sm transition-colors">
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

// Formateadores locales útiles para el ABM
function translateType(type: EmployeeType) {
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
    currency: "ARS"
  }).format(value);
}

export default EmployeeABMPage;