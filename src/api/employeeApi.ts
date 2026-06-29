import { apiClient } from "./client";
import type { Employee } from "../types/Employee";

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

  getEmployeeBonus: (id: number) =>
    apiClient.get<BonusResponse[]>(`/employees/${id}/bonus`),
};