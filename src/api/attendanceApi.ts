// src/api/attendanceApi.ts

export interface AttendanceBody {
  date: string;
  present: boolean;
  justifiedAbsence: boolean;
  checkIn: string;
  checkOut: string;
}

export interface AttendanceRecord {
  date: string;
  present: boolean;
  justifiedAbsence: boolean;
  checkIn: string;
  checkOut: string;
}

export interface OvertimeResponse {
  period: string;
  hours: number;
}

const BASE_URL = "http://localhost:8080/api"; // Reemplazá con tu URL base real

export const attendanceApi = {
  /**
   * Registra la asistencia diaria de un empleado
   */
  registerAttendance: async (employeeId: number, body: AttendanceBody): Promise<void> => {
    const response = await fetch(`${BASE_URL}/employees/${employeeId}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error("Error al registrar asistencia");
  },

  /**
   * Obtiene el listado de asistencias de un empleado para un período específico (ej: "2026-06")
   */
  getAttendanceByPeriod: async (employeeId: number, period: string): Promise<AttendanceRecord[]> => {
    const response = await fetch(`${BASE_URL}/employees/${employeeId}/attendance?period=${period}`);
    if (!response.ok) throw new Error("Error al obtener asistencia por período");
    return response.json();
  },

  /**
   * Obtiene las horas extras de un empleado para un período específico
   */
  getOvertimeByPeriod: async (employeeId: number, period: string): Promise<OvertimeResponse> => {
    const response = await fetch(`${BASE_URL}/employees/${employeeId}/attendance/overtime?period=${period}`);
    if (!response.ok) throw new Error("Error al obtener horas extras");
    return response.json();
  },
};