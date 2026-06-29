// src/pages/AttendancePage.tsx
import { useEffect, useMemo, useState, useCallback } from "react";
import { employeeApi } from "../api/employeeApi";
import { attendanceApi } from "../api/attendanceApi";
import { 
  deriveStatus, 
  translateStatus, 
  getBadgeStyles, 
  getCurrentDateDetails, 
  type AttendanceStatus 
} from "../utils/attendanceUtils";
import type { Employee } from "../types/Employee";

interface AttendanceUI {
  employeeId: number;
  checkIn: string;
  checkOut: string;
  status: AttendanceStatus;
}

const AttendancePage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendanceList, setAttendanceList] = useState<AttendanceUI[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [overtimeHours, setOvertimeHours] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Inicializamos con la fecha de hoy traída por la utilidad
  const { todayStr: initialTodayStr } = useMemo(() => getCurrentDateDetails(), []);
  const [selectedDate, setSelectedDate] = useState<string>(initialTodayStr);

  // Extraemos el período (YYYY-MM) dinámicamente de la fecha seleccionada en el calendario
  const currentPeriod = useMemo(() => {
    return selectedDate.substring(0, 7); // Si es '2026-06-15' devuelve '2026-06'
  }, [selectedDate]);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const fetchedEmployees = await employeeApi.getEmployees();
      setEmployees(fetchedEmployees);

      const attendancePromises = fetchedEmployees.map(async (emp) => {
        try {
          // Usamos el período dinámico del calendario
          const records = await attendanceApi.getAttendanceByPeriod(emp.id, currentPeriod);
          // Buscamos el registro que coincida con la fecha seleccionada en el calendario
          const targetRecord = records.find((r) => r.date === selectedDate);

          return {
            employeeId: emp.id,
            checkIn: targetRecord?.checkIn || "--",
            checkOut: targetRecord?.checkOut || "--",
            status: targetRecord 
              ? deriveStatus(targetRecord.present, targetRecord.justifiedAbsence, targetRecord.checkIn)
              : ("ABSENT" as AttendanceStatus),
          };
        } catch {
          return {
            employeeId: emp.id,
            checkIn: "--",
            checkOut: "--",
            status: "ABSENT" as AttendanceStatus,
          };
        }
      });

      const results = await Promise.all(attendancePromises);
      setAttendanceList(results);
    } catch (error) {
      console.error("Error al cargar el panel de asistencia:", error);
    } finally {
      setLoading(false);
    }
  }, [currentPeriod, selectedDate]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const rows = useMemo(() => {
    return employees.map((employee) => {
      const attendance = attendanceList.find((a) => a.employeeId === employee.id) || {
        checkIn: "--",
        checkOut: "--",
        status: "ABSENT" as AttendanceStatus,
      };
      return { employee, ...attendance };
    });
  }, [employees, attendanceList]);

  const filtered = rows.filter((row) =>
    `${row.employee.firstName} ${row.employee.lastName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Filtrado de empleados que NO registran nada en la fecha seleccionada
  const filteredAbsentRows = useMemo(() => filtered.filter(r => r.status === "ABSENT"), [filtered]);
  
  // IDs seleccionados válidos para modificar
  const selectedAbsentIds = useMemo(() => {
    return selectedIds.filter(id => {
      const row = rows.find(r => r.employee.id === id);
      return row?.status === "ABSENT";
    });
  }, [selectedIds, rows]);

  const singleSelectedRow = useMemo(() => {
    if (selectedIds.length === 1) {
      return filtered.find((r) => r.employee.id === selectedIds[0]) || null;
    }
    return null;
  }, [selectedIds, filtered]);

  useEffect(() => {
    if (singleSelectedRow) {
      setOvertimeHours(null);
      attendanceApi
        .getOvertimeByPeriod(singleSelectedRow.employee.id, currentPeriod)
        .then((res) => setOvertimeHours(res.hours))
        .catch(() => setOvertimeHours(0));
    }
  }, [singleSelectedRow, currentPeriod]);

  const handleSelectRow = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isAllAbsentSelected = useMemo(() => {
    return filteredAbsentRows.length > 0 && filteredAbsentRows.every(r => selectedIds.includes(r.employee.id));
  }, [filteredAbsentRows, selectedIds]);

  const handleSelectAll = () => {
    const absentIds = filteredAbsentRows.map(r => r.employee.id);
    if (absentIds.length === 0) return;

    if (isAllAbsentSelected) {
      setSelectedIds(prev => prev.filter(id => !absentIds.includes(id)));
    } else {
      setSelectedIds(prev => Array.from(new Set([...prev, ...absentIds])));
    }
  };

  /**
   * Registra el presente (Individual o Masivo) para la fecha seleccionada
   */
  const handleRegisterPresent = async () => {
    const idsToRegister = singleSelectedRow 
      ? [singleSelectedRow.employee.id] 
      : selectedAbsentIds;

    if (idsToRegister.length === 0) return;
    try {
      setSubmitting(true);
      const payload = {
        date: selectedDate, 
        present: true,
        justifiedAbsence: false,
        checkIn: "09:00",
        checkOut: "19:30",
      };

      await Promise.all(idsToRegister.map(id => attendanceApi.registerAttendance(id, payload)));
      alert("Presentismo registrado correctamente.");
      await fetchDashboardData();
      setSelectedIds([]);
    } catch (error) {
      console.error(error);
      alert("Error al registrar el presente.");
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Registra la Inasistencia Justificada para la fecha seleccionada
   */
  const handleRegisterJustifiedAbsence = async (employeeId: number) => {
    try {
      setSubmitting(true);
      const payload = {
        date: selectedDate, // Mantiene la fecha elegida del calendario
        present: false,
        justifiedAbsence: true,
        checkIn: "09:00",   // Cambiado según tu estructura requerida
        checkOut: "19:30",  // Cambiado según tu estructura requerida
      };

      await attendanceApi.registerAttendance(employeeId, payload);
      alert("Inasistencia justificada registrada con éxito.");
      await fetchDashboardData();
      setSelectedIds([]);
    } catch (error) {
      console.error(error);
      alert("Error al registrar la inasistencia.");
    } finally {
      setSubmitting(false);
    }
  };

  const present = rows.filter((r) => r.status === "PRESENT").length;
  const absent = rows.filter((r) => r.status === "ABSENT").length;
  const justified = rows.filter((r) => r.status === "JUSTIFIED").length;

  if (loading) {
    return <div className="p-8 text-center text-gray-500 font-medium">Cargando registros...</div>;
  }

  return (
    <div className="space-y-8">
      {/* HEADER CON CALENDARIO */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Asistencia y Horarios</h1>
          <p className="text-gray-500 mt-2">Control diario e histórico de asistencia del personal.</p>
        </div>
        
        <div className="bg-white p-3 border rounded-xl shadow-sm flex items-center gap-3">
          <label className="text-sm font-semibold text-slate-700 whitespace-nowrap">
            Fecha de consulta:
          </label>
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedIds([]); 
            }}
            className="border rounded-lg px-3 py-1.5 text-sm font-medium text-slate-800 focus:outline-blue-500 bg-slate-50 cursor-pointer"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
        <Card title="Presentes" value={present} />
        <Card title="Ausencias Injustificadas" value={absent} />
        <Card title="Ausencias Justificadas" value={justified} />
      </div>

      <div className="flex justify-between items-center gap-4">
        <input
          className="border rounded-lg px-4 py-2 w-80 shadow-sm focus:outline-blue-500"
          placeholder="Buscar empleado..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {selectedAbsentIds.length > 1 && (
          <button 
            onClick={handleRegisterPresent}
            disabled={submitting}
            className="px-5 py-2 rounded-lg text-white font-medium bg-blue-600 hover:bg-blue-700 transition-colors disabled:bg-blue-400"
          >
            {submitting ? "Procesando..." : `Dar Presente Masivo (${selectedAbsentIds.length})`}
          </button>
        )}
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl border shadow-sm overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
              <tr>
                <th className="p-4 w-12 text-center">
                  <input 
                    type="checkbox" 
                    className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4"
                    checked={isAllAbsentSelected}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className="p-4">Empleado</th>
                <th className="text-center p-4">Entrada</th>
                <th className="text-center p-4">Salida</th>
                <th className="text-center p-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => {
                const isChecked = selectedIds.includes(row.employee.id);
                const hasRegistration = row.status !== "ABSENT";

                return (
                  <tr
                    key={row.employee.id}
                    className={`hover:bg-slate-50 transition-colors ${isChecked ? "bg-blue-50/40" : ""}`}
                  >
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 disabled:opacity-40 disabled:cursor-not-allowed"
                        checked={isChecked}
                        disabled={hasRegistration}
                        onChange={() => handleSelectRow(row.employee.id)}
                      />
                    </td>
                    <td 
                      className="p-4 font-medium text-slate-900 cursor-pointer"
                      onClick={() => handleSelectRow(row.employee.id)}
                    >
                      {row.employee.lastName}, {row.employee.firstName}
                    </td>
                    <td className="text-center p-4 text-slate-600">{row.checkIn}</td>
                    <td className="text-center p-4 text-slate-600">{row.checkOut}</td>
                    <td className="text-center p-4">
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl border shadow-sm p-6 self-start">
          {selectedIds.length === 1 && singleSelectedRow ? (
            <>
              <h2 className="text-2xl font-bold text-slate-900">
                {singleSelectedRow.employee.firstName} {singleSelectedRow.employee.lastName}
              </h2>
              <p className="text-gray-500 text-sm mt-1">{singleSelectedRow.employee.email}</p>

              <div className="mt-6 space-y-3 border-t pt-4">
                <Info label="Tipo" value={singleSelectedRow.employee.employeeType} />
                <Info label="Entrada" value={singleSelectedRow.checkIn} />
                <Info label="Salida" value={singleSelectedRow.checkOut} />
                <Info label="Estado" value={translateStatus(singleSelectedRow.status)} />
                <Info 
                  label="Horas Extras (Mes)" 
                  value={overtimeHours !== null ? `${overtimeHours} hs` : "Cargando..."} 
                />
              </div>

              {singleSelectedRow.status === "ABSENT" ? (
                <div className="mt-8 flex flex-col gap-3">
                  <button
                    onClick={handleRegisterPresent}
                    disabled={submitting}
                    className="w-full bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:bg-green-400"
                  >
                    Registrar Presente
                  </button>
                  <button
                    onClick={() => handleRegisterJustifiedAbsence(singleSelectedRow.employee.id)}
                    disabled={submitting}
                    className="w-full bg-purple-600 text-white py-2 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:bg-purple-400"
                  >
                    Justificar Inasistencia
                  </button>
                </div>
              ) : (
                <div className="mt-6 p-3 bg-slate-50 border border-slate-200 rounded-lg text-center text-xs text-gray-500 font-medium">
                  Registro completado para esta fecha. Modo lectura.
                </div>
              )}
            </>
          ) : selectedIds.length > 1 ? (
            <div className="text-center py-8">
              <p className="text-lg font-semibold text-slate-800">Selección Múltiple Activa</p>
              <p className="text-gray-500 text-sm mt-2">
                Usá el botón superior de la tabla para procesar el presente de los <strong>{selectedAbsentIds.length}</strong> empleados seleccionados en lote para la fecha elegida.
              </p>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              Seleccioná un empleado para gestionar de forma individual su presentismo o justificar su inasistencia en la fecha seleccionada.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

function StatusBadge({ status }: { status: AttendanceStatus }) {
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getBadgeStyles(status)}`}>
      {translateStatus(status)}
    </span>
  );
}

function Card({ title, value }: { title: string; value: number }) {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-5">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h2 className="text-3xl font-bold mt-2 text-slate-800">{value}</h2>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold text-slate-700">{value}</span>
    </div>
  );
}

export default AttendancePage;