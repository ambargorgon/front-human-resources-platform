import { apiClient } from "./client";
import type { VacationRequest, CreateVacationRequest } from "../types/Vacation";

export const vacationApi = {
  getByEmployee: (employeeId: number) =>
    apiClient.get<VacationRequest[]>(`/employees/${employeeId}/vacations`),

  create: (employeeId: number, data: CreateVacationRequest) =>
    apiClient.post<VacationRequest>(`/employees/${employeeId}/vacations`, data),
};
