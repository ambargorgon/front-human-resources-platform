const AdminDashboard = () => {
  const stats = [
    {
      title: "Empleados Activos",
      value: 83,
      icon: "👥",
      color: "text-blue-600",
    },
    {
      title: "Vacaciones Pendientes",
      value: 12,
      icon: "🏖️",
      color: "text-emerald-600",
    },
    {
      title: "Bonos Liquidados",
      value: "$2.450.000",
      icon: "💰",
      color: "text-amber-600",
    },
    {
      title: "Nuevos Ingresos",
      value: 4,
      icon: "🆕",
      color: "text-purple-600",
    },
    {
      title: "Cumpleaños del Mes",
      value: 5,
      icon: "🎂",
      color: "text-pink-600",
    },
    {
      title: "Contratos por Vencer",
      value: 3,
      icon: "📄",
      color: "text-red-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Bienvenido al Panel de Recursos Humanos
        </h1>

        <p className="text-slate-500 mt-2">
          Consultá rápidamente el estado general de la organización.
        </p>
      </div>

      {/* Tarjetas */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
                {stat.title}
              </h3>

              <span className="text-3xl">{stat.icon}</span>
            </div>

            <p className={`mt-5 text-4xl font-bold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Resumen */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">
          Resumen del día
        </h2>

        <div className="space-y-3 text-slate-600">
          <p>
            ✅ La empresa cuenta actualmente con <strong>83 empleados activos</strong>.
          </p>

          <p>
            🏖️ Existen <strong>12 solicitudes de vacaciones</strong> pendientes de revisión.
          </p>

          <p>
            💰 Durante el período actual se liquidaron{" "}
            <strong>$2.450.000</strong> en bonos e incentivos.
          </p>

          <p>
            📄 Hay <strong>3 contratos</strong> próximos a vencer y requieren seguimiento.
          </p>
        </div>
      </div>

      {/* Accesos rápidos */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">
          Accesos rápidos
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="rounded-lg bg-blue-600 text-white py-3 font-medium hover:bg-blue-700 transition-colors">
            Empleados
          </button>

          <button className="rounded-lg bg-emerald-600 text-white py-3 font-medium hover:bg-emerald-700 transition-colors">
            Vacaciones
          </button>

          <button className="rounded-lg bg-amber-500 text-white py-3 font-medium hover:bg-amber-600 transition-colors">
            Liquidaciones
          </button>

          <button className="rounded-lg bg-purple-600 text-white py-3 font-medium hover:bg-purple-700 transition-colors">
            Capacitaciones
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;