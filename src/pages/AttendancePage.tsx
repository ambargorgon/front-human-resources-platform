import { useEffect, useMemo, useState } from "react";
import { employeeApi } from "../api/employeeApi";
import type { Employee } from "../types/Employee";

type AttendanceStatus =
  | "PRESENT"
  | "LATE"
  | "ABSENT"
  | "VACATION";

interface Attendance {
  employeeId: number;
  checkIn: string;
  checkOut: string;
  status: AttendanceStatus;
}

const attendanceData: Attendance[] = [
  {
    employeeId: 1,
    checkIn: "08:02",
    checkOut: "17:01",
    status: "PRESENT",
  },
  {
    employeeId: 2,
    checkIn: "08:18",
    checkOut: "17:00",
    status: "LATE",
  },
  {
    employeeId: 3,
    checkIn: "--",
    checkOut: "--",
    status: "ABSENT",
  },
  {
    employeeId: 4,
    checkIn: "--",
    checkOut: "--",
    status: "VACATION",
  },
];

const AttendancePage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  useEffect(() => {
    employeeApi.getEmployees().then(setEmployees);
  }, []);

  const rows = useMemo(() => {
    return employees.map((employee) => {
      const attendance =
        attendanceData.find((a) => a.employeeId === employee.id) || {
          checkIn: "--",
          checkOut: "--",
          status: "ABSENT" as AttendanceStatus,
        };

      return {
        employee,
        ...attendance,
      };
    });
  }, [employees]);

  const filtered = rows.filter((row) =>
    `${row.employee.firstName} ${row.employee.lastName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const present = rows.filter(r => r.status === "PRESENT").length;
  const late = rows.filter(r => r.status === "LATE").length;
  const absent = rows.filter(r => r.status === "ABSENT").length;
  const vacation = rows.filter(r => r.status === "VACATION").length;

  return (
    <div className="space-y-8">

      <div>

        <h1 className="text-3xl font-bold">
          Asistencia y Horarios
        </h1>

        <p className="text-gray-500 mt-2">
          Control diario de asistencia del personal.
        </p>

      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">

        <Card title="Presentes" value={present} />

        <Card title="Llegadas tarde" value={late} />

        <Card title="Ausentes" value={absent} />

        <Card title="Vacaciones" value={vacation} />

      </div>

      <div className="flex justify-between">

        <input
          className="border rounded-lg px-4 py-2 w-80"
          placeholder="Buscar empleado..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button className="bg-blue-600 text-white px-5 rounded-lg">
          Registrar asistencia
        </button>

      </div>

      <div className="grid xl:grid-cols-3 gap-6">

        <div className="xl:col-span-2 bg-white rounded-xl border shadow-sm overflow-hidden">

          <table className="w-full">

            <thead className="bg-slate-100">

              <tr>

                <th className="text-left p-4">Empleado</th>
                <th>Entrada</th>
                <th>Salida</th>
                <th>Estado</th>

              </tr>

            </thead>

            <tbody>

              {filtered.map((row) => (

                <tr
                  key={row.employee.id}
                  onClick={() => setSelectedEmployee(row)}
                  className="border-t hover:bg-slate-50 cursor-pointer"
                >

                  <td className="p-4">

                    {row.employee.lastName},{" "}
                    {row.employee.firstName}

                  </td>

                  <td>{row.checkIn}</td>

                  <td>{row.checkOut}</td>

                  <td>

                    <StatusBadge status={row.status} />

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        <div className="bg-white rounded-xl border shadow-sm p-6">

          {selectedEmployee ? (

            <>

              <h2 className="text-2xl font-bold">

                {selectedEmployee.employee.firstName}{" "}
                {selectedEmployee.employee.lastName}

              </h2>

              <p className="text-gray-500">

                {selectedEmployee.employee.email}

              </p>

              <div className="mt-6 space-y-3">

                <Info
                  label="Tipo"
                  value={selectedEmployee.employee.employeeType}
                />

                <Info
                  label="Entrada"
                  value={selectedEmployee.checkIn}
                />

                <Info
                  label="Salida"
                  value={selectedEmployee.checkOut}
                />

                <Info
                  label="Estado"
                  value={translateStatus(selectedEmployee.status)}
                />

              </div>

              <div className="mt-8 flex flex-col gap-3">

                <button className="bg-blue-600 text-white py-2 rounded-lg">
                  Editar horario
                </button>

                <button className="border py-2 rounded-lg">
                  Registrar ausencia
                </button>

              </div>

            </>

          ) : (

            <p className="text-gray-500">

              Seleccioná un empleado.

            </p>

          )}

        </div>

      </div>

    </div>
  );
};

function translateStatus(status: AttendanceStatus) {
  switch (status) {
    case "PRESENT":
      return "Presente";
    case "LATE":
      return "Llegó tarde";
    case "ABSENT":
      return "Ausente";
    default:
      return "Vacaciones";
  }
}

function StatusBadge({ status }: { status: AttendanceStatus }) {

  const styles = {
    PRESENT: "bg-green-100 text-green-700",
    LATE: "bg-yellow-100 text-yellow-700",
    ABSENT: "bg-red-100 text-red-700",
    VACATION: "bg-blue-100 text-blue-700",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status]}`}>
      {translateStatus(status)}
    </span>
  );
}

function Card({
  title,
  value,
}: {
  title: string;
  value: number;
}) {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-5">

      <p className="text-sm text-gray-500">
        {title}
      </p>

      <h2 className="text-3xl font-bold mt-3">
        {value}
      </h2>

    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between">

      <span className="text-gray-500">
        {label}
      </span>

      <span className="font-semibold">
        {value}
      </span>

    </div>
  );
}

export default AttendancePage;