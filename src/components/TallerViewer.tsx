import { Recycle } from "lucide-react";
import { formatGradeLabel } from "@/lib/grades";
import type { Taller } from "@/schemas/pedagogicalSchemas";

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export function TallerViewer({ taller }: { taller: Taller }) {
  return (
    <article className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="space-y-2 border-b border-slate-200 pb-4">
        <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
          Taller / Guía imprimible
        </span>
        <h2 className="text-2xl font-bold text-slate-900">{taller.titulo}</h2>
        <p className="text-sm text-slate-600">
          {taller.area} · {formatGradeLabel(taller.grado)}
        </p>
        <div className="grid gap-3 pt-2 text-sm text-slate-700 sm:grid-cols-2">
          <div className="border-b border-dashed border-slate-300 pb-1">
            Nombre del estudiante:
          </div>
          <div className="border-b border-dashed border-slate-300 pb-1">Fecha:</div>
        </div>
      </header>

      <section className="space-y-1.5">
        <h3 className="text-base font-semibold text-slate-900">Instrucciones</h3>
        <p className="text-sm text-slate-700">{taller.instrucciones}</p>
      </section>

      <div className="space-y-5">
        {taller.secciones.map((seccion, sIdx) => (
          <section
            key={sIdx}
            className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4"
          >
            <h3 className="font-semibold text-indigo-800">
              {sIdx + 1}. {seccion.titulo}
            </h3>
            <ol className="space-y-3">
              {seccion.actividades.map((act, aIdx) => (
                <li key={aIdx} className="rounded-md bg-white p-3 ring-1 ring-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500">
                      Actividad {sIdx + 1}.{aIdx + 1}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {act.tipo}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-800">{act.enunciado}</p>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <section className="space-y-2">
        <h3 className="text-base font-semibold text-slate-900">
          Materiales reciclables / de bajo costo
        </h3>
        <div className="flex gap-2">
          <Recycle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <List items={taller.materialesBajoCosto} />
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="text-base font-semibold text-slate-900">Adaptaciones DUA / PIAR</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h4 className="text-sm font-medium text-slate-900">Representación</h4>
            <List items={taller.adaptacionesDUA.representacion} />
          </div>
          <div>
            <h4 className="text-sm font-medium text-slate-900">Acción y expresión</h4>
            <List items={taller.adaptacionesDUA.accionExpresion} />
          </div>
          <div>
            <h4 className="text-sm font-medium text-slate-900">Motivación y participación</h4>
            <List items={taller.adaptacionesDUA.motivacionParticipacion} />
          </div>
          <div>
            <h4 className="text-sm font-medium text-slate-900">Ajustes razonables PIAR</h4>
            <List items={taller.adaptacionesDUA.ajustesPIAR} />
          </div>
        </div>
      </section>
    </article>
  );
}
