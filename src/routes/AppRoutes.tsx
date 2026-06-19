import { Navigate, Route, Routes } from "react-router-dom";
import type { UserRole } from "./routesConfig";
import { RoleSelector } from "../pages/RoleSelector";
import { AdminDashboard } from "../pages/AdminDashboard";
import { EmployeeDashboard } from "../pages/EmployeeDashboard";
import { GuestPage } from "../pages/GuestPage";

interface AppRoutesProps {
  currentRole: UserRole | null;
  onSelectRole: (role: any) => void;
}

export const AppRoutes: React.FC<AppRoutesProps> = ({ currentRole, onSelectRole }) => {
  return (
    <Routes>
      <Route
        path="/"
        element={!currentRole ? <RoleSelector onSelectRole={onSelectRole} /> : <Navigate to="/dashboard" />}
      />
      <Route
        path="/dashboard"
        element={
          currentRole === 'ADMIN' ? <AdminDashboard /> :
            currentRole === 'EMPLOYEE' ? <EmployeeDashboard /> :
              currentRole === 'GUEST' ? <GuestPage /> : <Navigate to="/" />
        }
      />
      <Route
        path="/vacations-calculator"
        element={currentRole === 'ADMIN' ? <div className="bg-white p-6 rounded-xl shadow border"><h2>🗓️ Calculadora de Vacaciones (Admin)</h2></div> : <Navigate to="/" />}
      />
      <Route
        path="/bonus-calculator"
        element={currentRole === 'ADMIN' ? <div className="bg-white p-6 rounded-xl shadow border"><h2>🪙 Liquidación de Bonos (Admin)</h2></div> : <Navigate to="/" />}
      />
      <Route
        path="/vacations"
        element={currentRole === 'EMPLOYEE' ? <div className="bg-white p-6 rounded-xl shadow border"><h2>✈️ Mis Solicitudes de Vacaciones</h2></div> : <Navigate to="/" />}
      />
      <Route
        path="/bonus"
        element={currentRole === 'EMPLOYEE' ? <div className="bg-white p-6 rounded-xl shadow border"><h2>💵 Mi Historial de Bonos</h2></div> : <Navigate to="/" />}
      />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};