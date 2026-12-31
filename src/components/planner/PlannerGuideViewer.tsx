"use client";

import { useState } from "react";
import { BookMarked, CheckCircle2, Info, Layers, Umbrella } from "lucide-react";
import { PlaneacionViewer } from "@/components/PlaneacionViewer";
import { RubricaViewer } from "@/components/RubricaViewer";
import type { ProjectedCalendar } from "@/lib/academicCalendar";
import {
  calculateDbaCoverage,
  findCurricularExample,
  mapMonthlyUnitsToProjection,
} from "@/lib/curriculoCatalog";
import { formatGradeLabel } from "@/lib/grades";
import type { PlannerScope } from "@/schemas/plannerSchemas";

interface PlannerGuideViewerProps {
  grado: number;
  area: string;
  scope: PlannerScope;
  selectedMonth: string;
  projection: ProjectedCalendar;
}

const TABS: Array<{ id: PlannerScope; label: string }> = [
  { id: "anual", label: "Anual (4 Periodos)" },
  { id: "mensual", label: "Mensual (Proyectado)" },
  { id: "semanal", label: "Semanal (Modelo)" },
  { id: "diario", label: "Diario (5 Fases + SIEE)" },
];

export function PlannerGuideViewer({
  grado,
  area,
  scope,
  selectedMonth,
  projection,
}: PlannerGuideViewerProps) {
  const [tabOverride, setTabOverride] = useState<{
    baseScope: PlannerScope;
    tab: PlannerScope;
  } | null>(null);

  const activeTab =
    tabOverride && tabOverride.baseScope === scope ? tabOverride.tab : scope;

  const example = findCurricularExample(grado, area);

  if (!example) {
    return (
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3 rounded-lg border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-950">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">
              Proyección de estructura curricular — {area} ({formatGradeLabel(grado)})
            </p>
            <p className="text-indigo-900">
              La proyección de calendario escolar ya está calculada arriba con{" "}
              <strong>{projection.summary.totalInstructionalWeeks} semanas lectivas</strong> y{" "}
              <strong>{projection.summary.totalRecessWeeks} semanas de receso</strong>{" "}
              descontadas. Usa el botón{" "}
              <strong>Generar planeador con IA</strong> en el formulario superior para crear y
              guardar tu planeador personalizado para{" "}
              <strong>
                {area} · {formatGradeLabel(grado)}
              </strong>
              . También puedes consultar el ejemplo curricular precargado en{" "}
              <strong>Grado 1.° · Lenguaje</strong>.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <th className="px-3 py-2">Mes</th>
                <th className="px-3 py-2">Semanas lectivas</th>
                <th className="px-3 py-2">Horas</th>
                <th className="px-3 py-2">Recesos descontados</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projection.months.map((m) => (
                <tr key={m.key}>
                  <td className="px-3 py-2 font-medium text-slate-900">
                    {m.monthName} {m.year}
                  </td>
                  <td className="px-3 py-2 text-slate-700">{m.instructionalWeeks} sem.</td>
                  <td className="px-3 py-2 text-slate-700">{m.totalHours} h</td>
                  <td className="px-3 py-2">
                    {m.recessWeeks > 0 ? (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
                        {m.recessWeeks} sem. ({m.recessLabels.join(", ")})
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Sin recesos</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  const coverage = calculateDbaCoverage(example);
  const monthlyWithUnits = mapMonthlyUnitsToProjection(example, projection);
  const modelWeekProjection = projection.weeks.find(
    (w) =>
      w.kind === "instructional" &&
      w.instructionalWeekNumber === example.semanaModelo.numeroSemanaLectiva,
  );

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="space-y-2 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800">
            <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
            Ejemplo guía MEN · Grado 1.° · Lenguaje
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Cobertura DBA V.2: {coverage.coveredDba}/{coverage.totalDba} ({coverage.percentage}%)
          </span>
        </div>
        <h2 className="text-xl font-bold text-slate-900">{example.metadata.titulo}</h2>
        <p className="text-sm text-slate-600">{example.metadata.descripcion}</p>
      </header>

      <div
        role="tablist"
        aria-label="Niveles del planeador"
        className="no-print flex flex-wrap gap-2 border-b border-slate-200 pb-3"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setTabOverride({ baseScope: scope, tab: tab.id })}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "anual" && (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Marco normativo aplicado
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
                {example.metadata.marcoNormativo.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Trazabilidad de los 8 DBA V.2
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {coverage.byDba.map((item) => (
                  <span
                    key={item.codigo}
                    title={item.enunciado}
                    className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-900"
                  >
                    {item.codigo} → P{item.periodos.join(", P")}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-semibold text-slate-900">
              Distribución anual en 4 periodos (10 semanas lectivas c/u)
            </h3>
            <div className="space-y-3">
              {example.periodos.map((periodo) => {
                const projectedPeriod = projection.periods.find(
                  (p) => p.periodNumber === periodo.numero,
                );
                return (
                  <article
                    key={periodo.numero}
                    className="rounded-lg border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-semibold text-indigo-800">
                        Periodo {periodo.numero}: {periodo.ejeIntegrador}
                      </h4>
                      <span className="text-xs font-medium text-slate-600">
                        Sem. lectivas {periodo.semanasLectivasInicio}–
                        {periodo.semanasLectivasFin} ·{" "}
                        {projectedPeriod?.dateRangeLabel ?? ""}
                      </span>
                    </div>
                    <p className="mt-1 text-xs italic text-slate-600">
                      {periodo.preguntaOrientadora}
                    </p>
                    <p className="mt-2 text-sm text-slate-700">{periodo.enfasisMalla}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                      {periodo.dbaCodigos.map((code) => (
                        <span
                          key={code}
                          className="rounded bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700"
                        >
                          {code}
                        </span>
                      ))}
                      {projectedPeriod && projectedPeriod.recessLabels.length > 0 && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-900">
                          Descuenta: {projectedPeriod.recessLabels.join(", ")}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-600">
                      <strong>Producto de periodo:</strong> {periodo.productoPeriodo}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === "mensual" && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Cada mes muestra las semanas lectivas reales tras descontar recesos y las unidades
            curriculares asignadas a esas semanas.
          </p>
          <div className="space-y-3">
            {monthlyWithUnits.map(({ month, units }) => {
              const isSelected = scope === "mensual" && month.key === selectedMonth;
              return (
                <article
                  key={month.key}
                  className={`rounded-lg border p-4 ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-500"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {month.monthName} {month.year}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-800">
                        {month.instructionalWeeks} sem. lectivas ({month.totalHours} h)
                      </span>
                      {month.recessWeeks > 0 && (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-900">
                          <Umbrella className="h-3 w-3" aria-hidden="true" />
                          -{month.recessWeeks} sem. ({month.recessLabels.join(", ")})
                        </span>
                      )}
                    </div>
                  </div>

                  {units.length > 0 ? (
                    <div className="mt-3 space-y-2">
                      {units.map((unit) => (
                        <div
                          key={unit.indice}
                          className="rounded-md border border-slate-100 bg-slate-50 p-3 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1 font-semibold text-indigo-800">
                            <span>
                              Unidad {unit.indice}: {unit.titulo}
                            </span>
                            <span>
                              Sem. lectivas {unit.semanasLectivas[0]}–
                              {unit.semanasLectivas[1]}
                            </span>
                          </div>
                          <p className="mt-1 text-slate-700">{unit.progresionCodigo}</p>
                          <p className="mt-1 text-slate-600">
                            <strong>Evidencia:</strong> {unit.evidenciaMensual}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {unit.dbaCodigos.map((code) => (
                              <span
                                key={code}
                                className="rounded bg-white px-1.5 py-0.5 font-medium text-indigo-700 ring-1 ring-indigo-200"
                              >
                                {code}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500">
                      Mes de cierre o transición sin unidades activas.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "semanal" && (
        <div className="space-y-5">
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-indigo-950">
                Semana Modelo {example.semanaModelo.numeroSemanaLectiva}:{" "}
                {example.semanaModelo.unidad}
              </h3>
              {modelWeekProjection && (
                <span className="text-xs font-medium text-indigo-800">
                  Proyección {projection.config.academicYear}:{" "}
                  {modelWeekProjection.dateRangeLabel}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-700">{example.semanaModelo.metaSemanal}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <th className="px-3 py-2">Día</th>
                  <th className="px-3 py-2">Foco Malla</th>
                  <th className="px-3 py-2">Tema de la sesión</th>
                  <th className="px-3 py-2">DBA</th>
                  <th className="px-3 py-2">Evidencia diaria</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {example.semanaModelo.sesiones.map((sesion) => (
                  <tr key={sesion.diaNumero}>
                    <td className="px-3 py-2 font-semibold text-slate-900">
                      {sesion.diaNombre}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-600">{sesion.focoMalla}</td>
                    <td className="px-3 py-2 text-slate-800">{sesion.tema}</td>
                    <td className="px-3 py-2 text-xs font-medium text-indigo-700">
                      {sesion.dbaCodigos.join(", ")}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-700">
                      {sesion.evidenciaDiaria}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2">
            <h4 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <Layers className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Línea de tiempo anual (lectivas vs. recesos descontados)
            </h4>
            <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
              {projection.weeks.map((week) => (
                <div
                  key={week.calendarWeekIndex}
                  className={`rounded border px-2.5 py-1.5 text-xs ${
                    week.kind === "recess"
                      ? "border-amber-200 bg-amber-50 text-amber-900"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between font-medium">
                    <span>
                      {week.kind === "recess"
                        ? `Receso · ${week.recessLabel}`
                        : `Sem. ${week.instructionalWeekNumber} (P${week.periodNumber})`}
                    </span>
                    <span>{week.dateRangeLabel}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "diario" && (
        <div className="space-y-6">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Matriz de articulación curricular MEN (Semana{" "}
              {example.sesionDiariaModelo.semanaLectiva} ·{" "}
              {example.sesionDiariaModelo.diaNombre})
            </h3>
            <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
              <div className="rounded bg-white p-3 ring-1 ring-slate-200">
                <dt className="font-semibold text-indigo-700">EBC (Ciclo 1.°-3.°)</dt>
                <dd className="mt-1 text-slate-700">
                  {example.sesionDiariaModelo.matrizArticulacionMEN.ebc}
                </dd>
              </div>
              <div className="rounded bg-white p-3 ring-1 ring-slate-200">
                <dt className="font-semibold text-indigo-700">DBA (Grado 1.°)</dt>
                <dd className="mt-1 text-slate-700">
                  {example.sesionDiariaModelo.matrizArticulacionMEN.dba}
                </dd>
              </div>
              <div className="rounded bg-white p-3 ring-1 ring-slate-200">
                <dt className="font-semibold text-indigo-700">Evidencia del DBA</dt>
                <dd className="mt-1 text-slate-700">
                  {example.sesionDiariaModelo.matrizArticulacionMEN.evidenciaDba}
                </dd>
              </div>
              <div className="rounded bg-white p-3 ring-1 ring-slate-200">
                <dt className="font-semibold text-indigo-700">Malla de Aprendizaje</dt>
                <dd className="mt-1 text-slate-700">
                  {example.sesionDiariaModelo.matrizArticulacionMEN.mallaDidactica}
                </dd>
              </div>
            </dl>
          </div>

          <PlaneacionViewer planeacion={example.sesionDiariaModelo.planeacion} />
          <RubricaViewer rubrica={example.sesionDiariaModelo.rubricaSIEE} />
        </div>
      )}
    </section>
  );
}
