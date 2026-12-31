import { CalendarCheck2, CheckCircle2, Layers, Recycle, Umbrella } from "lucide-react";
import { PlaneacionViewer } from "@/components/PlaneacionViewer";
import { RubricaViewer } from "@/components/RubricaViewer";
import { SeguimientoViewer } from "@/components/SeguimientoViewer";
import { formatGradeLabel, isPreschoolGrade } from "@/lib/grades";
import type {
  PlaneadorAnual,
  PlaneadorDiario,
  PlaneadorMensual,
  PlaneadorSemanal,
  PlannerCalendarMeta,
  PlannerGenerateResponse,
} from "@/schemas/plannerSchemas";

function CalendarBanner({ calendario }: { calendario: PlannerCalendarMeta }) {
  return (
    <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-4 text-xs text-indigo-950">
      <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
        <span className="inline-flex items-center gap-1.5">
          <CalendarCheck2 className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          Proyección escolar {calendario.academicYear} · {calendario.scopeLabel}
        </span>
        <span>
          {calendario.totalInstructionalWeeks} sem. lectivas · {calendario.weeklyHours} h/sem
        </span>
      </div>
      {calendario.recessSummary.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-amber-900">
          <Umbrella className="h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
          <span className="font-medium">Recesos descontados:</span>
          {calendario.recessSummary.map((r) => (
            <span
              key={r}
              className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-900"
            >
              {r}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function DuaBlock({
  dua,
}: {
  dua: PlaneadorSemanal["adaptacionesDUA"];
}) {
  return (
    <section className="space-y-2">
      <h3 className="text-base font-semibold text-slate-900">Adaptaciones DUA / PIAR</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {(
          [
            ["Representación", dua.representacion],
            ["Acción y expresión", dua.accionExpresion],
            ["Motivación y participación", dua.motivacionParticipacion],
            ["Ajustes razonables PIAR", dua.ajustesPIAR],
          ] as const
        ).map(([label, items]) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <h4 className="text-xs font-semibold text-slate-900">{label}</h4>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-700">
              {items.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function DiarioView({ data }: { data: PlaneadorDiario }) {
  const preschool = isPreschoolGrade(data.grado);
  return (
    <article className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="space-y-2">
        <span className="inline-block rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-semibold text-indigo-800">
          Planeador diario · Periodo {data.periodo}
        </span>
        <h2 className="text-2xl font-bold text-slate-900">{data.titulo}</h2>
        <p className="text-sm text-slate-600">
          {data.area} · {formatGradeLabel(data.grado)} · {data.fecha} · {data.duracionMinutos} min
        </p>
      </header>

      <CalendarBanner calendario={data.calendario} />

      <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Matriz de articulación curricular MEN
        </h3>
        <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
          <div className="rounded bg-white p-3 ring-1 ring-slate-200">
            <dt className="font-semibold text-indigo-700">
              {preschool ? "Bases Curriculares" : "EBC"}
            </dt>
            <dd className="mt-1 text-slate-700">{data.matrizArticulacionMEN.ebc}</dd>
          </div>
          <div className="rounded bg-white p-3 ring-1 ring-slate-200">
            <dt className="font-semibold text-indigo-700">
              {preschool ? "DBA Transición / Desarrollo" : "DBA"}
            </dt>
            <dd className="mt-1 text-slate-700">{data.matrizArticulacionMEN.dba}</dd>
          </div>
          <div className="rounded bg-white p-3 ring-1 ring-slate-200">
            <dt className="font-semibold text-indigo-700">Evidencia observable</dt>
            <dd className="mt-1 text-slate-700">{data.matrizArticulacionMEN.evidenciaDba}</dd>
          </div>
          <div className="rounded bg-white p-3 ring-1 ring-slate-200">
            <dt className="font-semibold text-indigo-700">
              {preschool ? "Actividad rectora / Momentos" : "Malla de Aprendizaje"}
            </dt>
            <dd className="mt-1 text-slate-700">{data.matrizArticulacionMEN.mallaDidactica}</dd>
          </div>
        </dl>
      </section>

      <PlaneacionViewer planeacion={data.planeacion} />
      {data.rubricaSIEE && <RubricaViewer rubrica={data.rubricaSIEE} />}
      {data.seguimientoDesarrollo && (
        <SeguimientoViewer seguimiento={data.seguimientoDesarrollo} />
      )}
    </article>
  );
}

function SemanalView({ data }: { data: PlaneadorSemanal }) {
  return (
    <article className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="space-y-2">
        <span className="inline-block rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-semibold text-indigo-800">
          Planeador semanal · Semana lectiva {data.numeroSemanaLectiva} (Periodo {data.periodo})
        </span>
        <h2 className="text-2xl font-bold text-slate-900">{data.titulo}</h2>
        <p className="text-sm text-slate-600">
          {data.area} · {formatGradeLabel(data.grado)} · {data.rangoFechas} · {data.horasSemanales} h/sem
        </p>
      </header>

      <CalendarBanner calendario={data.calendario} />

      <section className="space-y-1">
        <h3 className="text-base font-semibold text-slate-900">Unidad: {data.unidad}</h3>
        <p className="text-sm text-slate-700">{data.metaSemanal}</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">Factores EBC</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {data.factoresEbc.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">DBA articulados</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {data.dba.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="space-y-2">
        <h3 className="text-base font-semibold text-slate-900">Sesiones de la semana</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <th className="px-3 py-2">Día</th>
                <th className="px-3 py-2">Foco Malla</th>
                <th className="px-3 py-2">Tema</th>
                <th className="px-3 py-2">Actividad central</th>
                <th className="px-3 py-2">Evidencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.sesiones.map((s) => (
                <tr key={s.diaNumero}>
                  <td className="px-3 py-2 font-semibold text-slate-900">{s.diaNombre}</td>
                  <td className="px-3 py-2 text-xs text-slate-600">{s.focoMalla}</td>
                  <td className="px-3 py-2 text-slate-800">{s.tema}</td>
                  <td className="px-3 py-2 text-xs text-slate-700">{s.actividadCentral}</td>
                  <td className="px-3 py-2 text-xs text-slate-700">{s.evidenciaDiaria}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="flex items-center gap-1.5 text-base font-semibold text-slate-900">
          <Recycle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          Materiales de bajo costo
        </h3>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          {data.materialesBajoCosto.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      </section>

      <DuaBlock dua={data.adaptacionesDUA} />

      <section className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
        <h3 className="text-sm font-semibold text-emerald-950">Evaluación formativa semanal</h3>
        <p className="mt-1 text-sm text-emerald-900">{data.evaluacionFormativaSemanal}</p>
      </section>
    </article>
  );
}

function MensualView({ data }: { data: PlaneadorMensual }) {
  return (
    <article className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="space-y-2">
        <span className="inline-block rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-semibold text-indigo-800">
          Planeador mensual · {data.mesNombre}
        </span>
        <h2 className="text-2xl font-bold text-slate-900">{data.titulo}</h2>
        <p className="text-sm text-slate-600">
          {data.area} · {formatGradeLabel(data.grado)} · {data.semanasLectivasMes} sem. lectivas ({data.horasMes} h)
        </p>
      </header>

      <CalendarBanner calendario={data.calendario} />

      <section className="space-y-1">
        <h3 className="text-base font-semibold text-slate-900">Propósito mensual</h3>
        <p className="text-sm text-slate-700">{data.propositoMensual}</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">Factores EBC</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {data.factoresEbc.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">DBA del mes</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {data.dba.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900">
          Semanas lectivas reales del mes
        </h3>
        <div className="space-y-3">
          {data.semanas.map((sem) => (
            <div
              key={sem.numeroSemanaLectiva}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold text-indigo-800">
                  Semana {sem.numeroSemanaLectiva} (Periodo {sem.periodo}) · {sem.unidadTema}
                </h4>
                <span className="text-xs font-medium text-slate-600">{sem.rangoFechas}</span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                <strong>Énfasis Malla:</strong> {sem.enfasisMalla}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
                {sem.actividadesClave.map((act, idx) => (
                  <li key={idx}>{act}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-slate-600">
                <strong>Evidencia semanal:</strong> {sem.evidenciaSemanal}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="flex items-center gap-1.5 text-base font-semibold text-slate-900">
          <Recycle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          Materiales de bajo costo
        </h3>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          {data.materialesBajoCosto.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      </section>

      <DuaBlock dua={data.adaptacionesDUA} />

      <section className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
        <h3 className="text-sm font-semibold text-emerald-950">Producto mensual</h3>
        <p className="mt-1 text-sm text-emerald-900">{data.productoMensual}</p>
      </section>
    </article>
  );
}

function AnualView({ data }: { data: PlaneadorAnual }) {
  return (
    <article className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-block rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-semibold text-indigo-800">
            Planeador anual · Año lectivo {data.anioLectivo}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {data.totalSemanasLectivas} sem. lectivas · {data.totalHorasAnuales} h anuales
          </span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">{data.titulo}</h2>
        <p className="text-sm text-slate-600">
          {data.area} · {formatGradeLabel(data.grado)} · {data.intensidadHorariaSemanal} h/semana
        </p>
      </header>

      <CalendarBanner calendario={data.calendario} />

      <section className="space-y-1">
        <h3 className="text-base font-semibold text-slate-900">Enfoque anual</h3>
        <p className="text-sm text-slate-700">{data.enfoqueAnual}</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">Marco normativo</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {data.marcoNormativo.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">EBC del ciclo</h3>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
            {data.ebcCiclo.map((item, idx) => (
              <li key={idx}>
                <strong className="text-slate-900">{item.factor}:</strong> {item.enunciadoCiclo}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="space-y-2">
        <h3 className="text-base font-semibold text-slate-900">
          Trazabilidad de DBA anuales
        </h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {data.dbaAnuales.map((d, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
              <div className="flex items-center justify-between font-semibold text-indigo-800">
                <span>{d.codigo}</span>
                <span>Periodos: {d.periodos.join(", ")}</span>
              </div>
              <p className="mt-1 text-slate-700">{d.enunciado}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="flex items-center gap-1.5 text-base font-semibold text-slate-900">
          <Layers className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          Distribución anual por periodos
        </h3>
        <div className="space-y-3">
          {data.periodos.map((p) => (
            <article key={p.numero} className="rounded-lg border border-slate-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold text-indigo-800">
                  Periodo {p.numero}: {p.ejeIntegrador}
                </h4>
                <span className="text-xs font-medium text-slate-600">
                  {p.semanasLectivas} sem. · {p.rangoFechas}
                </span>
              </div>
              <p className="mt-1 text-xs italic text-slate-600">{p.preguntaOrientadora}</p>
              <p className="mt-2 text-sm text-slate-700">{p.enfasisMalla}</p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                {p.dbaCodigos.map((code) => (
                  <span
                    key={code}
                    className="rounded bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700"
                  >
                    {code}
                  </span>
                ))}
                {p.recesosDescontados.length > 0 && (
                  <span className="rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-900">
                    Descuenta: {p.recesosDescontados.join(", ")}
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-slate-700">
                <strong>Unidades clave:</strong> {p.unidadesClave.join(" · ")}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                <strong>Producto:</strong> {p.productoPeriodo}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                <strong>Evaluación SIEE:</strong> {p.criterioEvaluacionSIEE}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <h3 className="text-sm font-semibold text-slate-900">Estrategia DUA / PIAR anual</h3>
        <p className="mt-1 text-sm text-slate-700">{data.estrategiaDUAAnual}</p>
      </section>

      <section className="space-y-2">
        <h3 className="flex items-center gap-1.5 text-base font-semibold text-slate-900">
          <Recycle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          Materiales de bajo costo sugeridos
        </h3>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          {data.materialesBajoCostoAnuales.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}

export function PlannerViewer({ resource }: { resource: PlannerGenerateResponse }) {
  switch (resource.tipoRecurso) {
    case "planeador_diario":
      return <DiarioView data={resource.contenido} />;
    case "planeador_semanal":
      return <SemanalView data={resource.contenido} />;
    case "planeador_mensual":
      return <MensualView data={resource.contenido} />;
    case "planeador_anual":
      return <AnualView data={resource.contenido} />;
  }
}
