// src/components/AttendanceComponents.tsx
import{ translateStatus, getBadgeStyles } from "../utils/attendanceUtils";
import type {AttendanceStatus} from "../utils/attendanceUtils";

export function StatusBadge({ status }: { status: AttendanceStatus }) {
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getBadgeStyles(status)}`}>
      {translateStatus(status)}
    </span>
  );
}

export function Card({ title, value }: { title: string; value: number }) {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-5">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h2 className="text-3xl font-bold mt-2 text-slate-800">{value}</h2>
    </div>
  );
}

export function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold text-slate-700">{value}</span>
    </div>
  );
}