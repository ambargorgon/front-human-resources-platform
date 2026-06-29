export type VacationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface VacationRequest {
  id: number;
  startDate: string;
  endDate: string;
  requestedDays: number;
  reason: string;
  status: VacationStatus;
}

export interface CreateVacationRequest {
  startDate: string;
  endDate: string;
  reason: string;
}
