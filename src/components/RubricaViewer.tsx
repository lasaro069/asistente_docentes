import { formatGradeLabel } from "@/lib/grades";
import type { Rubrica } from "@/schemas/pedagogicalSchemas";

export function RubricaViewer({ rubrica }: { rubrica: Rubrica }) {
  return (
    <article className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="space-y-1">
        <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
          Rúbrica de evaluación · Decreto 1290 / SIEE
        </span>
        <h2 className="text-2xl font-bold text-slate-900">{rubrica.titulo}</h2>
        <p className="text-sm text-slate-600">
          {rubrica.area} · {formatGradeLabel(rubrica.grado)}
        </p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-indigo-600 text-white">
              <th className="border border-indigo-700 px-3 py-2.5 font-semibold">Criterio</th>
              <th className="border border-indigo-700 px-3 py-2.5 font-semibold">Superior</th>
              <th className="border border-indigo-700 px-3 py-2.5 font-semibold">Alto</th>
              <th className="border border-indigo-700 px-3 py-2.5 font-semibold">Básico</th>
              <th className="border border-indigo-700 px-3 py-2.5 font-semibold">Bajo</th>
            </tr>
          </thead>
          <tbody>
            {rubrica.criterios.map((item, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                <td className="border border-slate-200 px-3 py-2.5 align-top font-semibold text-slate-900">
                  {item.criterio}
                </td>
                <td className="border border-slate-200 px-3 py-2.5 align-top text-slate-700">
                  {item.superior}
                </td>
                <td className="border border-slate-200 px-3 py-2.5 align-top text-slate-700">
                  {item.alto}
                </td>
                <td className="border border-slate-200 px-3 py-2.5 align-top text-slate-700">
                  {item.basico}
                </td>
                <td className="border border-slate-200 px-3 py-2.5 align-top text-slate-700">
                  {item.bajo}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
