import { apiClient } from "./client";
import type { Training, CreateTrainingRequest } from "../types/Training";

export const trainingApi = {
  getTrainings: () =>
    apiClient.get<Training[]>("/trainings"),

  createTraining: (data: CreateTrainingRequest) =>
    apiClient.post<Training>("/trainings", data),

  enrollEmployee: (trainingId: number, employeeId: number) =>
    apiClient.post<void>(`/trainings/${trainingId}/enrollments`, { employeeId }),

  getEnrollments: (trainingId: number) =>
    apiClient.get<import("../types/Employee").Employee[]>(`/trainings/${trainingId}/enrollments`),
};
