import { useEffect, useState } from "react";
import { trainingApi } from "../api/trainingApi";
import { employeeApi } from "../api/employeeApi";
import type { Training, CreateTrainingRequest } from "../types/Training";
import type { Employee } from "../types/Employee";

interface EnrollmentsModalProps {
  training: Training;
  onClose: () => void;
}

const EnrollmentsModal = ({ training, onClose }: EnrollmentsModalProps) => {
  const [enrolled, setEnrolled] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    trainingApi
      .getEnrollments(training.id)
      .then(setEnrolled)
      .finally(() => setLoading(false));
  }, [training.id]);

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl border w-full max-w-md overflow-hidden">
        <div className="p-5 border-b bg-slate-50 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800">
            Inscriptos — {training.name}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-xl leading-none">✕</button>
        </div>

        <div className="p-5">
          {loading ? (
            <p className="text-gray-400 text-sm animate-pulse">Cargando...</p>
          ) : enrolled.length === 0 ? (
            <p className="text-gray-400 text-sm">No hay empleados inscriptos en este curso.</p>
          ) : (
            <ul className="divide-y">
              {enrolled.map((emp) => (
                <li key={emp.id} className="py-3 flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs">
                    {emp.firstName[0]}{emp.lastName[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {emp.firstName} {emp.lastName}
                    </p>
                    <p className="text-xs text-slate-400">{emp.email}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-5 border-t flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm border font-medium rounded-xl hover:bg-slate-50 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

const emptyForm: CreateTrainingRequest = {
  name: "",
  instructorName: "",
  duration: "",
};

const TrainingPage = () => {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(null);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [enrolling, setEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState("");
  const [enrollSuccess, setEnrollSuccess] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<CreateTrainingRequest>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [showEnrollments, setShowEnrollments] = useState(false);

  useEffect(() => {
    Promise.all([trainingApi.getTrainings(), employeeApi.getEmployees()])
      .then(([trainingsData, employeesData]) => {
        setTrainings(trainingsData);
        setEmployees(employeesData);
        if (trainingsData.length > 0) setSelectedTraining(trainingsData[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const refreshTrainings = () => {
    trainingApi.getTrainings().then((data) => {
      setTrainings(data);
      if (selectedTraining) {
        const updated = data.find((t) => t.id === selectedTraining.id);
        if (updated) setSelectedTraining(updated);
      }
    });
  };

  const handleEnroll = async () => {
    if (!selectedTraining || !selectedEmployeeId) return;
    setEnrolling(true);
    setEnrollError("");
    setEnrollSuccess(false);
    try {
      await trainingApi.enrollEmployee(selectedTraining.id, Number(selectedEmployeeId));
      setEnrollSuccess(true);
      setSelectedEmployeeId("");
      refreshTrainings();
    } catch (err) {
      setEnrollError(err instanceof Error ? err.message : "Error al inscribir");
    } finally {
      setEnrolling(false);
    }
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError("");
    try {
      await trainingApi.createTraining(formData);
      setIsModalOpen(false);
      setFormData(emptyForm);
      refreshTrainings();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Error al crear");
    } finally {
      setSaving(false);
    }
  };

  const handleSelectTraining = (training: Training) => {
    setSelectedTraining(training);
    setSelectedEmployeeId("");
    setEnrollError("");
    setEnrollSuccess(false);
    setShowEnrollments(false);
  };

  if (loading) {
    return <p className="text-gray-500 animate-pulse">Cargando capacitaciones...</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Capacitaciones</h1>
          <p className="text-gray-500 mt-2">Gestión de cursos e inscripción de empleados.</p>
        </div>
        <button
          onClick={() => { setIsModalOpen(true); setSaveError(""); setFormData(emptyForm); }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2.5 rounded-xl text-sm shadow-sm transition-all"
        >
          + Nueva Capacitación
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Lista de cursos */}
        <div className="xl:col-span-2 bg-white rounded-xl border shadow-sm">
          <div className="border-b p-4">
            <h2 className="font-semibold text-lg">Cursos disponibles</h2>
          </div>

          {trainings.length === 0 ? (
            <p className="p-6 text-gray-400 text-sm">No hay capacitaciones registradas.</p>
          ) : (
            <div className="divide-y">
              {trainings.map((training) => (
                <button
                  key={training.id}
                  onClick={() => handleSelectTraining(training)}
                  className={`w-full text-left p-5 transition hover:bg-slate-50 ${
                    selectedTraining?.id === training.id ? "bg-blue-50" : ""
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-lg">{training.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Instructor: {training.instructorName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-blue-600">{training.enrolledCount}</p>
                      <p className="text-xs text-gray-500">inscriptos</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Panel lateral */}
        <div className="bg-white rounded-xl border shadow-sm p-6">
          {selectedTraining ? (
            <>
              <h2 className="text-2xl font-bold">{selectedTraining.name}</h2>

              <div className="mt-6 space-y-4">
                <Info label="Instructor" value={selectedTraining.instructorName} />
                <Info label="Duración" value={selectedTraining.duration} />
                <Info label="Inscriptos" value={`${selectedTraining.enrolledCount} empleados`} />
              </div>

              <hr className="my-6" />

              <h3 className="font-semibold mb-3">Inscribir empleado</h3>

              <select
                value={selectedEmployeeId}
                onChange={(e) => {
                  setSelectedEmployeeId(e.target.value);
                  setEnrollError("");
                  setEnrollSuccess(false);
                }}
                className="w-full border rounded-lg p-2 text-sm"
              >
                <option value="">Seleccionar empleado...</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.lastName}, {emp.firstName}
                  </option>
                ))}
              </select>

              {enrollError && (
                <p className="mt-2 text-xs text-red-600">{enrollError}</p>
              )}
              {enrollSuccess && (
                <p className="mt-2 text-xs text-emerald-600">¡Empleado inscripto correctamente!</p>
              )}

              <button
                onClick={handleEnroll}
                disabled={!selectedEmployeeId || enrolling}
                className="w-full mt-4 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {enrolling ? "Inscribiendo..." : "Inscribir"}
              </button>

              <button
                onClick={() => setShowEnrollments(true)}
                className="w-full mt-3 border py-2 rounded-lg hover:bg-gray-100 transition-colors text-sm"
              >
                Ver empleados inscriptos
              </button>
            </>
          ) : (
            <p className="text-gray-500">Seleccioná un curso para ver el detalle.</p>
          )}
        </div>
      </div>

      {/* Modal: inscriptos */}
      {showEnrollments && selectedTraining && (
        <EnrollmentsModal
          training={selectedTraining}
          onClose={() => setShowEnrollments(false)}
        />
      )}

      {/* Modal: nueva capacitación */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border w-full max-w-md overflow-hidden">
            <div className="p-5 border-b bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">Nueva Capacitación</h2>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Nombre</label>
                <input
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Instructor</label>
                <input
                  required
                  name="instructorName"
                  value={formData.instructorName}
                  onChange={handleFormChange}
                  className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">
                  Duración (ej: "20 horas", "3 semanas")
                </label>
                <input
                  required
                  name="duration"
                  value={formData.duration}
                  onChange={handleFormChange}
                  className="w-full border rounded-xl p-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              {saveError && (
                <p className="text-xs text-red-600">{saveError}</p>
              )}

              <div className="pt-4 border-t flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm border font-medium rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 font-medium text-white rounded-xl shadow-sm transition-colors disabled:opacity-50"
                >
                  {saving ? "Guardando..." : "Crear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

export default TrainingPage;
