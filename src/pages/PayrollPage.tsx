// src/pages/PayrollPage.tsx
import { useEffect, useMemo, useState, useCallback } from "react";
import { employeeApi } from "../api/employeeApi";
import { payrollApi } from "../api/payrollApi"; // Asegúrate de importar tu API de liquidaciones
import type { Employee } from "../types/Employee";

interface PayrollRecord {
  period: string; // Ej: "2026-06"
  bonus: number;
  deductions: number;
  status: "PENDING" | "PAID";
}

interface PayrollUI {
  employeeId: number;
  bonus: number;
  deductions: number;
  status: "PENDING" | "PAID";
}

interface PayrollEmployee {
  employee: Employee;
  bonus: number;
  deductions: number;
  netSalary: number;
  status: "PENDING" | "PAID";
}

const PayrollPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payrollList, setPayrollList] = useState<PayrollUI[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState("2026-06"); // Período actual por defecto
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Carga de empleados e historial del período seleccionado
  const fetchPayrollDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const fetchedEmployees = await employeeApi.getEmployees();
      setEmployees(fetchedEmployees);

      const payrollPromises = fetchedEmployees.map(async (emp) => {
        try {
          // GET api/employees/{{employeeId}}/payroll
          const history: any[] = await payrollApi.getPayrollHistory(emp.id);

          // Buscamos si existe un registro de liquidación para el mes seleccionado
          const periodRecord = history.find((r) => r.period === selectedPeriod);

          return {
            employeeId: emp.id,
            // Si el backend usa 'bonus' u 'overtimeAmount', lo tomamos dinámicamente
            bonus: periodRecord?.bonus ?? periodRecord?.overtimeAmount ?? 0,
            deductions: periodRecord?.deductions ?? 0,

            // SOLUCIÓN: Si el registro existe en el array del mes, significa que YA FUE LIQUIDADO
            status: periodRecord ? ("PAID" as const) : ("PENDING" as const),
          };
        } catch {
          return {
            employeeId: emp.id,
            bonus: 0,
            deductions: 0,
            status: "PENDING" as const,
          };
        }
      });

      const results = await Promise.all(payrollPromises);
      setPayrollList(results);
    } catch (error) {
      console.error("Error al cargar datos de liquidación:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod]);

  useEffect(() => {
    fetchPayrollDashboard();
  }, [fetchPayrollDashboard]);

  // Modelamos la lista unificada combinando Empleado + Datos de Liquidación
  const payrollEmployees: PayrollEmployee[] = useMemo(() => {
    return employees.map((employee) => {
      const payroll = payrollList.find((p) => p.employeeId === employee.id) ?? {
        bonus: 0,
        deductions: 0,
        status: "PENDING" as const,
      };

      return {
        employee,
        bonus: payroll.bonus,
        deductions: payroll.deductions,
        netSalary: employee.baseSalary + payroll.bonus - payroll.deductions,
        status: payroll.status,
      };
    });
  }, [employees, payrollList]);

  // Derivamos el empleado seleccionado dinámicamente usando su ID
  const selectedEmployee = useMemo(() => {
    if (selectedEmployeeId !== null) {
      return payrollEmployees.find((e) => e.employee.id === selectedEmployeeId) || null;
    }
    return payrollEmployees[0] || null;
  }, [selectedEmployeeId, payrollEmployees]);

  // Seteamos el primer elemento por defecto la primera vez que carga
  useEffect(() => {
    if (payrollEmployees.length && selectedEmployeeId === null) {
      setSelectedEmployeeId(payrollEmployees[0].employee.id);
    }
  }, [payrollEmployees, selectedEmployeeId]);

  const filteredEmployees = payrollEmployees.filter((emp) =>
    `${emp.employee.firstName} ${emp.employee.lastName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Acciones: Liquidar Empleado Seleccionado Individualmente
  const handleLiquidateSingle = async (employeeId: number) => {
    try {
      setSubmitting(true);
      // POST api/employees/{{employeeId}}/payroll?period=2025-06
      await payrollApi.payEmployee(employeeId, selectedPeriod);
      alert("Empleado liquidado correctamente.");
      await fetchPayrollDashboard();
    } catch (error) {
      console.error(error);
      alert("Error al procesar la liquidación del empleado.");
    } finally {
      setSubmitting(false);
    }
  };

  // Acciones: Liquidación Masiva general (Mes Anterior)
  const handleLiquidateAllMassive = async () => {
    if (!confirm("¿Confirmas que deseas ejecutar la liquidación masiva automática para todo el personal del mes anterior?")) return;
    try {
      setSubmitting(true);
      await payrollApi.runMassPayroll();
      alert("Liquidación masiva del mes anterior procesada con éxito.");
      await fetchPayrollDashboard();
    } catch (error) {
      console.error(error);
      alert("Error al ejecutar la corrida de pagos masiva.");
    } finally {
      setSubmitting(false);
    }
  };

  // Cálculos de KPIs
  const totalPayroll = payrollEmployees.reduce((sum, emp) => sum + emp.netSalary, 0);
  const paid = payrollEmployees.filter((e) => e.status === "PAID").length;
  const pending = payrollEmployees.filter((e) => e.status === "PENDING").length;

  if (loading) {
    return <p className="text-gray-500 p-8 text-center animate-pulse font-medium">Cargando datos de liquidaciones...</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Liquidación de Sueldos</h1>
          <p className="text-gray-500 mt-2">Gestión de liquidaciones y bonos del período activo.</p>
        </div>

        {/* Selector de Período*/}
        <select
          value={selectedPeriod}
          onChange={(e) => {
            setSelectedPeriod(e.target.value);
            setSelectedEmployeeId(null); 
          }}
          className="border rounded-lg px-4 py-2 bg-white font-medium text-slate-700 shadow-sm cursor-pointer focus:outline-blue-500"
        >
          <option value="2026-07">Julio 2026</option>
          <option value="2026-06">Junio 2026</option>
          <option value="2026-05">Mayo 2026</option>
          <option value="2026-04">Abril 2026</option>
        </select>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <Card title="Empleados" value={payrollEmployees.length} />
        <Card title="Total a Pagar" value={`$${totalPayroll.toLocaleString()}`} />
        <Card title="Liquidados" value={paid} />
        <Card title="Pendientes" value={pending} />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleLiquidateAllMassive}
          disabled={submitting}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:bg-blue-400"
        >
          {submitting ? "Procesando..." : "Liquidar Todo (Mes Anterior)"}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl border shadow-sm overflow-hidden self-start">
          <div className="p-4 border-b bg-slate-50/50">
            <input
              type="text"
              placeholder="Buscar empleado..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 shadow-sm focus:outline-blue-500"
            />
          </div>

          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-700 font-semibold uppercase">
              <tr>
                <th className="p-4">Empleado</th>
                <th>Tipo</th>
                <th>Base</th>
                <th>Bono</th>
                <th>Neto</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEmployees.map((emp) => (
                <tr
                  key={emp.employee.id}
                  onClick={() => setSelectedEmployeeId(emp.employee.id)}
                  className={`cursor-pointer hover:bg-slate-50 transition-colors ${selectedEmployee?.employee.id === emp.employee.id ? "bg-blue-50/60" : ""
                    }`}
                >
                  <td className="p-4 font-medium text-slate-900">
                    {emp.employee.lastName}, {emp.employee.firstName}
                  </td>
                  <td className="text-slate-600">{emp.employee.employeeType}</td>
                  <td className="text-slate-600">${emp.employee.baseSalary.toLocaleString()}</td>
                  <td className="text-green-600 font-semibold">${emp.bonus.toLocaleString()}</td>
                  <td className="font-bold text-slate-900">${emp.netSalary.toLocaleString()}</td>
                  <td>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${emp.status === "PAID"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                        }`}
                    >
                      {emp.status === "PAID" ? "Liquidado" : "Pendiente"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl border shadow-sm p-6 self-start">
          {selectedEmployee ? (
            <>
              <h2 className="text-2xl font-bold text-slate-900">
                {selectedEmployee.employee.firstName} {selectedEmployee.employee.lastName}
              </h2>
              <p className="text-gray-500 mt-1 text-sm">{selectedEmployee.employee.email}</p>

              <div className="mt-6 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Tipo de empleado</span>
                  <span className="font-semibold text-slate-700">{selectedEmployee.employee.employeeType}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Fecha de ingreso</span>
                  <span className="font-semibold text-slate-700">
                    {new Date(selectedEmployee.employee.hireDate).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Días de vacaciones</span>
                  <span className="font-semibold text-slate-700">{selectedEmployee.employee.vacationDays}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Estado del empleado</span>
                  <span className={selectedEmployee.employee.active ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}>
                    {selectedEmployee.employee.active ? "Activo" : "Inactivo"}
                  </span>
                </div>

                <hr className="my-4" />

                <Item label="Sueldo Base" value={selectedEmployee.employee.baseSalary} />
                <Item label="Bonos" value={selectedEmployee.bonus} green />
                <Item label="Descuentos" value={selectedEmployee.deductions} red />

                <hr className="my-4" />

                <div className="flex justify-between text-xl font-bold text-slate-900">
                  <span>Neto a cobrar</span>
                  <span>${selectedEmployee.netSalary.toLocaleString()}</span>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                {selectedEmployee.status === "PENDING" ? (
                  <button
                    onClick={() => handleLiquidateSingle(selectedEmployee.employee.id)}
                    disabled={submitting}
                    className="w-full bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors disabled:bg-emerald-400"
                  >
                    {submitting ? "Liquidando..." : "Liquidar Empleado"}
                  </button>
                ) : (
                  <div className="w-full bg-slate-50 border text-center py-2 rounded-lg font-medium text-xs text-gray-500">
                    Liquidación asentada para este período.
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="text-gray-500 text-center py-8">Seleccioná un empleado para ver el detalle de cobros.</p>
          )}
        </div>
      </div>
    </div>
  );
};

interface CardProps {
  title: string;
  value: string | number;
}

function Card({ title, value }: CardProps) {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-5">
      <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">{title}</p>
      <h2 className="mt-3 text-3xl font-bold text-slate-800">{value}</h2>
    </div>
  );
}

interface ItemProps {
  label: string;
  value: number;
  green?: boolean;
  red?: boolean;
}

function Item({ label, value, green, red }: ItemProps) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className={`font-semibold ${green ? "text-green-600" : red ? "text-red-600" : "text-slate-700"}`}>
        ${value.toLocaleString()}
      </span>
    </div>
  );
}

export default PayrollPage;