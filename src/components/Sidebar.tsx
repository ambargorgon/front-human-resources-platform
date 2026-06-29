import { NavLink } from "react-router-dom";
import { navigationItems } from "../routes/navigation";


export const Sidebar = () => {
  return (
    <aside className="w-64 h-screen sticky top-0 bg-slate-900 text-white shadow-xl flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-2xl font-black tracking-wide text-blue-400">
          HRPlatform
        </h1>

        <p className="text-xs uppercase tracking-widest text-slate-400 mt-1">
          Recursos Humanos
        </p>
      </div>

      {/* Navegación */}
      <nav className="flex-1 px-4 py-6 flex flex-col gap-2">
        {navigationItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `rounded-lg px-4 py-3 transition-all font-medium ${
                isActive
                  ? "bg-blue-600 text-white shadow"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
        HRPlatform v1.0
      </div>
    </aside>
  );
};