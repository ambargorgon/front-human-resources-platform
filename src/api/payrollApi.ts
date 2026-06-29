// src/api/payrollApi.ts
import { apiClient } from "./client";

export interface PayrollRecord {
  id?: number;
  employeeId?: number;
  period: string;       // Formato: "2026-06"
  bonus: number;
  deductions: number;
  status: "PENDING" | "PAID";
  netSalary?: number;
  createdAt?: string;
}

export const payrollApi = {
  /**
   * Obtiene todo el historial de liquidaciones de un empleado específico.
   * * GET /api/employees/{{employeeId}}/payroll
   */
  getPayrollHistory: (employeeId: number) =>
    apiClient.get<PayrollRecord[]>(`/employees/${employeeId}/payroll`),

  /**
   * Procesa la liquidación individual de un empleado para un período específico.
   * * POST /api/employees/{{employeeId}}/payroll?period=YYYY-MM
   */
  payEmployee: (employeeId: number, period: string) =>
    apiClient.post<void>(
      // 1. Lo mandamos directo en la URL para solucionar el error del Backend
      `/employees/${employeeId}/payroll?period=${period}`, 
      null, 
      // 2. Lo dejamos acá también para solucionar el error de TypeScript
      { params: { period } } 
    ),

  /**
   * Ejecuta la corrida masiva de sueldos para todo el personal (Mes Anterior).
   * * POST /api/payroll/run
   */
  runMassPayroll: () =>
    apiClient.post<void>(
      "/payroll/run", 
      null, 
      // Enviamos un período vacío para cumplir estrictamente con el tipo 
      // que te pedía el error de la imagen anterior, sin necesidad de usar 'as any'
      { params: { period: "" } } 
    ),
};