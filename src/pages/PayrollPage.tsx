import { useEffect, useMemo, useState } from "react";
import { employeeApi } from "../api/employeeApi";
import type { Employee } from "../types/Employee";

interface PayrollData {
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

const payrollData: PayrollData[] = [
  {
    employeeId: 1,
    bonus: 35000,
    deductions: 18000,
    status: "PENDING",
  },
  {
    employeeId: 2,
    bonus: 18000,
    deductions: 12000,
    status: "PAID",
  },
  {
    employeeId: 3,
    bonus: 22000,
    deductions: 15000,
    status: "PENDING",
  },
];

const PayrollPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [selectedEmployee, setSelectedEmployee] =
    useState<PayrollEmployee | null>(null);

  useEffect(() => {
    employeeApi
      .getEmployees()
      .then(setEmployees)
      .finally(() => setLoading(false));
  }, []);

  const payrollEmployees: PayrollEmployee[] = useMemo(() => {
    return employees.map((employee) => {
      const payroll =
        payrollData.find((p) => p.employeeId === employee.id) ?? {
          bonus: 0,
          deductions: 0,
          status: "PENDING" as const,
        };

      return {
        employee,
        bonus: payroll.bonus,
        deductions: payroll.deductions,
        netSalary:
          employee.baseSalary +
          payroll.bonus -
          payroll.deductions,
        status: payroll.status,
      };
    });
  }, [employees]);

  useEffect(() => {
    if (payrollEmployees.length && !selectedEmployee) {
      setSelectedEmployee(payrollEmployees[0]);
    }
  }, [payrollEmployees]);

  const filteredEmployees = payrollEmployees.filter((emp) =>
    `${emp.employee.firstName} ${emp.employee.lastName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalPayroll = payrollEmployees.reduce(
    (sum, emp) => sum + emp.netSalary,
    0
  );

  const paid = payrollEmployees.filter(
    (e) => e.status === "PAID"
  ).length;

  const pending = payrollEmployees.filter(
    (e) => e.status === "PENDING"
  ).length;

  if (loading) {
    return (
      <p className="text-gray-500 animate-pulse">
        Cargando empleados...
      </p>
    );
  }

  return (
    <div className="space-y-8">

      {/* Header */}

      <div className="flex justify-between items-center">

        <div>

          <h1 className="text-3xl font-bold">
            Liquidación de Sueldos
          </h1>

          <p className="text-gray-500 mt-2">
            Gestión de liquidaciones y bonos del período.
          </p>

        </div>

        <select className="border rounded-lg px-4 py-2 bg-white">

          <option>Julio 2026</option>
          <option>Junio 2026</option>

        </select>

      </div>

      {/* KPIs */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        <Card
          title="Empleados"
          value={payrollEmployees.length}
        />

        <Card
          title="Total a Pagar"
          value={`$${totalPayroll.toLocaleString()}`}
        />

        <Card
          title="Liquidados"
          value={paid}
        />

        <Card
          title="Pendientes"
          value={pending}
        />

      </div>

      {/* Botones */}

      <div className="flex flex-wrap gap-3">

        <button className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700">
          Procesar Liquidación
        </button>

        <button className="bg-emerald-600 text-white px-5 py-2 rounded-lg hover:bg-emerald-700">
          Liquidar Todo
        </button>

        <button className="bg-orange-500 text-white px-5 py-2 rounded-lg hover:bg-orange-600">
          Cerrar Período
        </button>

        <button className="border px-5 py-2 rounded-lg hover:bg-gray-100">
          Exportar Excel
        </button>

      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Tabla */}

        <div className="xl:col-span-2 bg-white rounded-xl border shadow-sm overflow-hidden">

          <div className="p-4 border-b">

            <input
              type="text"
              placeholder="Buscar empleado..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />

          </div>

          <table className="w-full">

            <thead className="bg-slate-100 text-sm">

              <tr>

                <th className="text-left p-4">Empleado</th>
                <th className="text-left">Tipo</th>
                <th className="text-left">Base</th>
                <th className="text-left">Bono</th>
                <th className="text-left">Neto</th>
                <th className="text-left">Estado</th>

              </tr>

            </thead>

            <tbody>

              {filteredEmployees.map((emp) => (

                <tr
                  key={emp.employee.id}
                  onClick={() => setSelectedEmployee(emp)}
                  className={`border-t cursor-pointer hover:bg-slate-50 ${
                    selectedEmployee?.employee.id === emp.employee.id
                      ? "bg-blue-50"
                      : ""
                  }`}
                >

                  <td className="p-4 font-medium">
                    {emp.employee.lastName},{" "}
                    {emp.employee.firstName}
                  </td>

                  <td>{emp.employee.employeeType}</td>

                  <td>
                    $
                    {emp.employee.baseSalary.toLocaleString()}
                  </td>

                  <td className="text-green-600 font-semibold">
                    $
                    {emp.bonus.toLocaleString()}
                  </td>

                  <td className="font-bold">
                    $
                    {emp.netSalary.toLocaleString()}
                  </td>

                  <td>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        emp.status === "PAID"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {emp.status === "PAID"
                        ? "Liquidado"
                        : "Pendiente"}
                    </span>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>
                {/* Panel lateral */}

        <div className="bg-white rounded-xl border shadow-sm p-6">

          {selectedEmployee ? (
            <>
              <h2 className="text-2xl font-bold">
                {selectedEmployee.employee.firstName}{" "}
                {selectedEmployee.employee.lastName}
              </h2>

              <p className="text-gray-500 mt-1">
                {selectedEmployee.employee.email}
              </p>

              <div className="mt-6 space-y-3">

                <div className="flex justify-between">
                  <span className="text-gray-500">Tipo de empleado</span>

                  <span className="font-semibold">
                    {selectedEmployee.employee.employeeType}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Fecha de ingreso</span>

                  <span className="font-semibold">
                    {new Date(
                      selectedEmployee.employee.hireDate
                    ).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">
                    Días de vacaciones
                  </span>

                  <span className="font-semibold">
                    {selectedEmployee.employee.vacationDays}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">
                    Estado del empleado
                  </span>

                  <span
                    className={
                      selectedEmployee.employee.active
                        ? "text-green-600 font-semibold"
                        : "text-red-600 font-semibold"
                    }
                  >
                    {selectedEmployee.employee.active
                      ? "Activo"
                      : "Inactivo"}
                  </span>
                </div>

                <hr className="my-4" />

                <Item
                  label="Sueldo Base"
                  value={selectedEmployee.employee.baseSalary}
                />

                <Item
                  label="Bonos"
                  value={selectedEmployee.bonus}
                  green
                />

                <Item
                  label="Descuentos"
                  value={selectedEmployee.deductions}
                  red
                />

                <hr />

                <div className="flex justify-between text-xl font-bold">

                  <span>Neto a cobrar</span>

                  <span>
                    $
                    {selectedEmployee.netSalary.toLocaleString()}
                  </span>

                </div>

              </div>

              <div className="mt-8 flex flex-col gap-3">

                <button className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  Ver detalle
                </button>

                <button className="bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition-colors">
                  Liquidar empleado
                </button>

                <button className="border py-2 rounded-lg hover:bg-gray-100 transition-colors">
                  Descargar recibo
                </button>

              </div>
            </>
          ) : (
            <p className="text-gray-500">
              Seleccioná un empleado para ver el detalle.
            </p>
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

      <p className="text-sm text-gray-500 uppercase tracking-wide">
        {title}
      </p>

      <h2 className="mt-3 text-3xl font-bold text-slate-800">
        {value}
      </h2>

    </div>
  );
}

interface ItemProps {
  label: string;
  value: number;
  green?: boolean;
  red?: boolean;
}

function Item({
  label,
  value,
  green,
  red,
}: ItemProps) {
  return (
    <div className="flex justify-between">

      <span>{label}</span>

      <span
        className={`font-semibold ${
          green
            ? "text-green-600"
            : red
            ? "text-red-600"
            : ""
        }`}
      >
        ${value.toLocaleString()}
      </span>

    </div>
  );
}

export default PayrollPage;