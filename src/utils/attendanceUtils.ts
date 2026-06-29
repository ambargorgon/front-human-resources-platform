// src/utils/attendanceUtils.ts

export type AttendanceStatus = "PRESENT" | "LATE" | "ABSENT" | "JUSTIFIED" | "VACATION";

/**
 * Determina el estado basándose estrictamente en los flags del backend
 */
export const deriveStatus = (present: boolean, justified: boolean, checkIn: string): AttendanceStatus => {
  if (!present) return justified ? "JUSTIFIED" : "ABSENT";
  if (checkIn > "09:00") return "LATE"; 
  return "PRESENT";
};

/**
 * Traducciones amigables diferenciando los tipos de ausencias
 */
export const translateStatus = (status: AttendanceStatus): string => {
  switch (status) {
    case "PRESENT": return "Presente";
    case "LATE": return "Llegó tarde";
    case "ABSENT": return "Ausente Injustificado";
    case "JUSTIFIED": return "Ausente Justificado";
    default: return "Vacaciones";
  }
};

/**
 * Estilos visuales: El justificado usará una paleta púrpura para diferenciarse del rojo (Injustificado)
 */
export const getBadgeStyles = (status: AttendanceStatus): string => {
  const styles = {
    PRESENT: "bg-green-100 text-green-700",
    LATE: "bg-yellow-100 text-yellow-700",
    ABSENT: "bg-red-100 text-red-700",
    JUSTIFIED: "bg-purple-100 text-purple-700", 
    VACATION: "bg-blue-100 text-blue-700",
  };
  return styles[status] || "";
};

export const getCurrentDateDetails = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return {
    period: `${year}-${month}`,
    todayStr: `${year}-${month}-${day}`,
  };
};