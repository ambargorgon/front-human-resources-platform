export const EmployeeType = {
  FULL_TIME: 'FULL_TIME',
  PART_TIME: 'PART_TIME',
  CONTRACTOR: 'CONTRACTOR',
} as const;

export type EmployeeTypeKind = typeof EmployeeType[keyof typeof EmployeeType];

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  hireDate: string;
  employeeType: EmployeeTypeKind;
  position: string;
  department: string;
  baseSalary: number;
  vacationDays: number;
  active: boolean;
}

export interface CreateEmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  hireDate: string;
  employeeType: EmployeeTypeKind;
  position: string;
  department: string;
  baseSalary: number;
}

export interface UpdateEmployeeRequest {
  firstName?: string;
  lastName?: string;
  baseSalary?: number;
  vacationDays?: number;
}