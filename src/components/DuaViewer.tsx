import { Clock, Recycle } from "lucide-react";
import { formatGradeLabel } from "@/lib/grades";
import type { Dua } from "@/schemas/pedagogicalSchemas";

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export function DuaViewer({ dua }: { dua: Dua }) {
  return (
    <article className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="space-y-1">
        <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          Adaptaciones DUA / PIAR
        </span>
        <h2 className="text-2xl font-bold text-slate-900">{dua.titulo}</h2>
        <p className="text-sm text-slate-600">
          {dua.area} · {formatGradeLabel(dua.grado)}
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="mb-2 text-sm font-semibold text-indigo-800">Representación</h3>
          <List items={dua.adaptaciones.representacion} />
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="mb-2 text-sm font-semibold text-indigo-800">Acción y expresión</h3>
          <List items={dua.adaptaciones.accionExpresion} />
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="mb-2 text-sm font-semibold text-indigo-800">
            Motivación y participación
          </h3>
          <List items={dua.adaptaciones.motivacionParticipacion} />
        </div>
      </section>

      <section className="rounded-lg border border-amber-200 bg-amber-50 p-4">
        <h3 className="mb-2 text-base font-semibold text-amber-900">
          Ajustes razonables PIAR
        </h3>
        <List items={dua.adaptaciones.ajustesPIAR} />
      </section>

      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Recycle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          Actividades con material reciclable o de bajo costo
        </h3>
        <div className="space-y-3">
          {dua.actividadesBajoCosto.map((act, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="font-semibold text-slate-900">{act.titulo}</h4>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {act.duracionMinutos} min
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-700">{act.descripcion}</p>
              {act.materiales.length > 0 && (
                <p className="mt-2 text-xs text-slate-500">
                  Materiales: {act.materiales.join(", ")}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
