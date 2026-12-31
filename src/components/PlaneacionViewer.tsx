import { Clock, Recycle } from "lucide-react";
import { formatGradeLabel } from "@/lib/grades";
import type { Planeacion } from "@/schemas/pedagogicalSchemas";

const FASES = [
  ["exploracion", "1. Exploración"],
  ["estructuracion", "2. Estructuración"],
  ["practica", "3. Práctica"],
  ["transferencia", "4. Transferencia"],
  ["valoracion", "5. Valoración"],
] as const;

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {children}
    </section>
  );
}

export function PlaneacionViewer({ planeacion }: { planeacion: Planeacion }) {
  return (
    <article className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="space-y-1">
        <h2 className="text-2xl font-bold text-slate-900">{planeacion.titulo}</h2>
        <p className="text-sm text-slate-600">
          {planeacion.area} · {formatGradeLabel(planeacion.grado)} · {planeacion.tema}
        </p>
        <p className="inline-flex items-center gap-1 text-sm text-slate-600">
          <Clock className="h-4 w-4" aria-hidden="true" /> {planeacion.duracionMinutos} minutos
        </p>
      </header>

      <Section title="Objetivo de aprendizaje">
        <p className="text-sm text-slate-700">{planeacion.objetivoAprendizaje}</p>
      </Section>
      <Section title="DBA">
        <List items={planeacion.dba} />
      </Section>
      <Section title="Estándar básico de competencia">
        <p className="text-sm text-slate-700">{planeacion.estandarBasico}</p>
      </Section>
      <Section title="Competencias">
        <List items={planeacion.competencias} />
      </Section>

      <Section title="Desarrollo de la clase">
        <div className="space-y-4">
          {FASES.map(([key, label]) => {
            const fase = planeacion.fases[key];
            return (
              <div key={key} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-semibold text-indigo-700">
                    {label}: {fase.titulo}
                  </h4>
                  <span className="text-xs text-slate-500">{fase.duracionMinutos} min</span>
                </div>
                <p className="mt-1 text-sm text-slate-700">{fase.descripcion}</p>
                {fase.materiales.length > 0 && (
                  <p className="mt-2 text-xs text-slate-500">
                    Materiales: {fase.materiales.join(", ")}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Materiales reciclables / de bajo costo">
        <div className="flex gap-2">
          <Recycle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <List items={planeacion.materialesBajoCosto} />
        </div>
      </Section>

      <Section title="Adaptaciones DUA / PIAR">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h4 className="text-sm font-medium">Representación</h4>
            <List items={planeacion.adaptacionesDUA.representacion} />
          </div>
          <div>
            <h4 className="text-sm font-medium">Acción y expresión</h4>
            <List items={planeacion.adaptacionesDUA.accionExpresion} />
          </div>
          <div>
            <h4 className="text-sm font-medium">Motivación y participación</h4>
            <List items={planeacion.adaptacionesDUA.motivacionParticipacion} />
          </div>
          <div>
            <h4 className="text-sm font-medium">Ajustes razonables PIAR</h4>
            <List items={planeacion.adaptacionesDUA.ajustesPIAR} />
          </div>
        </div>
      </Section>

      <Section title="Evidencias de aprendizaje">
        <List items={planeacion.evidenciasAprendizaje} />
      </Section>
    </article>
  );
}
