import { useEffect, useState } from "react";
import { employeeApi } from "../api/employeeApi";
import type { Employee } from "../types/Employee";
import { courses } from "../data/courses";

const TrainingPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedCourse, setSelectedCourse] = useState(courses[0]);
  const [selectedEmployee, setSelectedEmployee] = useState("");

  useEffect(() => {
    employeeApi.getEmployees().then(setEmployees);
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Capacitaciones</h1>
        <p className="text-gray-500 mt-2">
          Gestión de cursos e inscripción de empleados.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Lista de cursos */}

        <div className="xl:col-span-2 bg-white rounded-xl border shadow-sm">

          <div className="border-b p-4">
            <h2 className="font-semibold text-lg">
              Cursos disponibles
            </h2>
          </div>

          <div className="divide-y">

            {courses.map((course) => (

              <button
                key={course.id}
                onClick={() => setSelectedCourse(course)}
                className={`w-full text-left p-5 transition hover:bg-slate-50 ${
                  selectedCourse.id === course.id
                    ? "bg-blue-50"
                    : ""
                }`}
              >
                <div className="flex justify-between items-center">

                  <div>

                    <h3 className="font-semibold text-lg">
                      {course.name}
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      Instructor: {course.instructor}
                    </p>

                  </div>

                  <div className="text-right">

                    <p className="font-bold text-blue-600">
                      {course.enrolled}
                    </p>

                    <p className="text-xs text-gray-500">
                      inscriptos
                    </p>

                  </div>

                </div>

              </button>

            ))}

          </div>

        </div>

        {/* Panel lateral */}

        <div className="bg-white rounded-xl border shadow-sm p-6">

          <h2 className="text-2xl font-bold">
            {selectedCourse.name}
          </h2>

          <div className="mt-6 space-y-4">

            <Info
              label="Instructor"
              value={selectedCourse.instructor}
            />

            <Info
              label="Duración"
              value={selectedCourse.duration}
            />

            <Info
              label="Días"
              value={selectedCourse.schedule}
            />

            <Info
              label="Horario"
              value={selectedCourse.time}
            />

            <Info
              label="Inscriptos"
              value={`${selectedCourse.enrolled} empleados`}
            />

          </div>

          <hr className="my-6" />

          <h3 className="font-semibold mb-3">
            Inscribir empleado
          </h3>

          <select
            value={selectedEmployee}
            onChange={(e) => setSelectedEmployee(e.target.value)}
            className="w-full border rounded-lg p-2"
          >
            <option value="">
              Seleccionar empleado...
            </option>

            {employees.map((employee) => (
              <option
                key={employee.id}
                value={employee.id}
              >
                {employee.lastName}, {employee.firstName}
              </option>
            ))}

          </select>

          <button
            className="w-full mt-4 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
          >
            Inscribir
          </button>

          <button
            className="w-full mt-3 border py-2 rounded-lg hover:bg-gray-100"
          >
            Ver empleados inscriptos
          </button>

        </div>

      </div>
    </div>
  );
};

interface InfoProps {
  label: string;
  value: string;
}

function Info({ label, value }: InfoProps) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

export default TrainingPage;