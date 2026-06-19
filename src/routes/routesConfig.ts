import type { NavItem } from '../components/Sidebar';

export type UserRole = 'ADMIN' | 'EMPLOYEE' | 'GUEST';

export const NAVIGATION_LINKS: Record<UserRole, NavItem[]> = {
  ADMIN: [
    { name: '👥 Gestión de Empleados', path: '/dashboard' },
    { name: '📅 Control de Vacaciones', path: '/vacations-calculator' },
    { name: '💰 Liquidación de Bonos', path: '/bonus-calculator' }
  ],
  EMPLOYEE: [
    { name: '👤 Mi Perfil', path: '/dashboard' },
    { name: '✈️ Solicitar Vacaciones', path: '/vacations' },
    { name: '💵 Mis Recibos y Bonos', path: '/bonus' }
  ],
  GUEST: [
    { name: '📄 Adjuntar Currículum', path: '/dashboard' }
  ]
};