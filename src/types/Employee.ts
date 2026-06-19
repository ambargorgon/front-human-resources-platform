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
    hireDate: Date;
    employeeType: EmployeeTypeKind;
    baseSalary: number;
    vacationDays: number;
    active:boolean;
}