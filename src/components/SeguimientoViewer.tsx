import { formatGradeLabel } from "@/lib/grades";
import type { Seguimiento } from "@/schemas/pedagogicalSchemas";

export function SeguimientoViewer({ seguimiento }: { seguimiento: Seguimiento }) {
  return (
    <article className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="space-y-1">
        <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
          Seguimiento al desarrollo integral · Documento 25 MEN
        </span>
        <h2 className="text-2xl font-bold text-slate-900">{seguimiento.titulo}</h2>
        <p className="text-sm text-slate-600">
          {seguimiento.area} · {formatGradeLabel(seguimiento.grado)}
        </p>
      </header>

      <section className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
        <p className="font-semibold text-slate-900">Propósito de la educación inicial</p>
        <p className="mt-1 text-slate-700">{seguimiento.propositoEducacionInicial}</p>
        <p className="mt-2 text-xs text-indigo-800">
          <strong>Actividad rectora priorizada:</strong> {seguimiento.actividadRectora}
        </p>
      </section>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-teal-700 text-white">
              <th className="border border-teal-800 px-3 py-2.5 font-semibold">Dimensión</th>
              <th className="border border-teal-800 px-3 py-2.5 font-semibold">
                Aspecto a observar
              </th>
              <th className="border border-teal-800 px-3 py-2.5 font-semibold">En proceso</th>
              <th className="border border-teal-800 px-3 py-2.5 font-semibold">Consolidado</th>
              <th className="border border-teal-800 px-3 py-2.5 font-semibold">
                Evidencia observable
              </th>
            </tr>
          </thead>
          <tbody>
            {seguimiento.indicadoresDesarrollo.map((ind, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                <td className="border border-slate-200 px-3 py-2.5 align-top font-semibold text-slate-900">
                  {ind.dimension}
                </td>
                <td className="border border-slate-200 px-3 py-2.5 align-top text-slate-700">
                  {ind.aspectoObservar}
                </td>
                <td className="border border-slate-200 px-3 py-2.5 align-top text-slate-700">
                  {ind.enProceso}
                </td>
                <td className="border border-slate-200 px-3 py-2.5 align-top text-slate-700">
                  {ind.consolidado}
                </td>
                <td className="border border-slate-200 px-3 py-2.5 align-top text-slate-700">
                  {ind.evidenciaObservacion}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Guía para registro anecdótico
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {seguimiento.guiaRegistroAnecdotico.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Recomendaciones para las familias
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {seguimiento.recomendacionesFamilias.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
