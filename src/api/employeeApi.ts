// src/api/employeeApi.ts
import { apiClient } from "./client";
import type { Employee, CreateEmployeeRequest, UpdateEmployeeRequest } from "../types/Employee";

export interface BonusResponse {
  id: number;
  employeeId: number;
  amount: number;
  bonusType: string;
  period: string;
}

export const employeeApi = {
  getEmployees: () =>
    apiClient.get<Employee[]>("/employees"),

  createEmployee: (data: CreateEmployeeRequest) =>
    apiClient.post<Employee>(
      "/employees", 
      data, 
      {
        params: {
          period: ""
        }
      } // Argumento 3: Configuración vacía obligatoria
    ),

  updateEmployee: (id: number, data: UpdateEmployeeRequest) =>
    apiClient.put<Employee>(`/employees/${id}`, data),

  deactivateEmployee: (id: number) =>
    apiClient.delete<void>(`/employees/${id}`),

  getEmployeeBonus: (id: number) =>
    apiClient.get<BonusResponse[]>(`/employees/${id}/bonus`),
};