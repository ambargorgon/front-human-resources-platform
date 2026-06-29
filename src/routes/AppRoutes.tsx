import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import AdminDashboard  from "../pages/AdminDashboard";
import AttendancePage from "../pages/AttendancePage";
import EmployeesPage from "../pages/EmployeesPage";
import PayrollPage from "../pages/PayrollPage";
import TrainingPage from "../pages/TrainingPage";
import VacationsPage from "../pages/VacationsPage";

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Redirección inicial */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Dashboard */}
      <Route path="/dashboard" element={<AdminDashboard />} />

      {/* Empleados */}
      <Route path="/employees" element={<EmployeesPage />} />

      {/* Vacaciones */}
      <Route path="/vacations-control" element={<VacationsPage />} />

      {/* Asistencia */}
      <Route path="/attendance" element={<AttendancePage />} />

      {/* Liquidaciones */}
      <Route path="/payroll" element={<PayrollPage />} />

      {/* Capacitaciones */}
      <Route path="/training" element={<TrainingPage />} />

      {/* Ruta inexistente */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};