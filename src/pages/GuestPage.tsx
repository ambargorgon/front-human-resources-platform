export const GuestPage = () => {
  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-md border border-gray-200 flex flex-col gap-6 my-10">
      <div className="flex flex-col gap-1 text-center">
        <h2 className="text-xl font-bold text-gray-800">Bolsa de Trabajo</h2>
        <p className="text-xs text-gray-500">Formá parte de nuestro equipo de desarrollo</p>
      </div>

      <div className="border-2 border-dashed border-gray-300 bg-gray-50 rounded-lg p-8 flex flex-col items-center justify-center gap-3 cursor-not-allowed">
        <span className="text-3xl">📄</span>
        <p className="text-sm font-medium text-gray-600 text-center">Arrastrá tu CV aquí o buscá un archivo</p>
        <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded font-mono">Próxima implementación</span>
      </div>

      <button disabled className="w-full bg-slate-400 text-white py-2 rounded-lg font-medium text-sm cursor-not-allowed">
        Enviar Postulación
      </button>
    </div>
  );
};