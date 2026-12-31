"use client";

import { AlertTriangle, CalendarCheck2, Clock, Umbrella } from "lucide-react";
import {
  checkDateInRecess,
  formatSpanishDate,
  formatSpanishDateRange,
  type ProjectedCalendar,
} from "@/lib/academicCalendar";
import type { PlannerScope } from "@/schemas/plannerSchemas";

interface CalendarProjectionSummaryProps {
  projection: ProjectedCalendar;
  scope: PlannerScope;
  selectedMonth: string;
  selectedWeekNumber: number;
  selectedDate: string;
}

export function CalendarProjectionSummary({
  projection,
  scope,
  selectedMonth,
  selectedWeekNumber,
  selectedDate,
}: CalendarProjectionSummaryProps) {
  const { summary, periods, months, weeks, config } = projection;

  const activeMonth = months.find((m) => m.key === selectedMonth) ?? months[0];
  const activeWeek =
    weeks.find(
      (w) => w.kind === "instructional" && w.instructionalWeekNumber === selectedWeekNumber,
    ) ?? weeks.find((w) => w.kind === "instructional");
  const dateInRecess =
    scope === "diario" ? checkDateInRecess(selectedDate, config) : null;

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarCheck2 className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-900">
            Proyección del calendario escolar {config.academicYear}
          </h2>
        </div>
        <span className="text-xs text-slate-600">
          {formatSpanishDateRange(summary.startDate, summary.endDate)} ({summary.totalCalendarWeeks}{" "}
          sem. calendario)
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-indigo-100 bg-indigo-50/70 p-3">
          <div className="text-xs font-medium text-indigo-700">Semanas lectivas</div>
          <div className="mt-1 text-xl font-bold text-indigo-950">
            {summary.totalInstructionalWeeks}
          </div>
          <div className="text-xs text-indigo-700">Meta MEN (4 periodos)</div>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
          <div className="flex items-center gap-1 text-xs font-medium text-amber-800">
            <Umbrella className="h-3.5 w-3.5" aria-hidden="true" />
            Recesos descontados
          </div>
          <div className="mt-1 text-xl font-bold text-amber-950">
            {summary.totalRecessWeeks} sem.
          </div>
          <div className="text-xs text-amber-800">No cuentan como lectivas</div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-1 text-xs font-medium text-slate-600">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Horas proyectadas
          </div>
          <div className="mt-1 text-xl font-bold text-slate-900">{summary.totalHours} h</div>
          <div className="text-xs text-slate-600">{config.weeklyHours} h/semana</div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-xs font-medium text-slate-600">Fecha de cierre</div>
          <div className="mt-1 text-xl font-bold text-slate-900">
            {formatSpanishDate(summary.endDate)}
          </div>
          <div className="text-xs text-slate-600">
            Inicia {formatSpanishDate(summary.startDate)}
          </div>
        </div>
      </div>

      {scope === "mensual" && activeMonth && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 px-4 py-3 text-sm text-slate-800">
          <span className="font-semibold text-indigo-900">
            Mes seleccionado: {activeMonth.monthName} {activeMonth.year}
          </span>{" "}
          · {activeMonth.instructionalWeeks} semanas lectivas reales ({activeMonth.totalHours} h)
          {activeMonth.recessWeeks > 0 && (
            <span className="ml-2 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
              Descuenta {activeMonth.recessWeeks} sem. ({activeMonth.recessLabels.join(", ")})
            </span>
          )}
        </div>
      )}

      {scope === "semanal" && activeWeek && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 px-4 py-3 text-sm text-slate-800">
          <span className="font-semibold text-indigo-900">
            Semana lectiva {activeWeek.instructionalWeekNumber}:
          </span>{" "}
          {activeWeek.dateRangeLabel} · Periodo {activeWeek.periodNumber} ({activeWeek.monthName})
        </div>
      )}

      {scope === "diario" && dateInRecess && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            La fecha seleccionada ({formatSpanishDate(selectedDate)}) cae dentro del receso{" "}
            <strong>{dateInRecess.label}</strong> (
            {formatSpanishDateRange(dateInRecess.startDate, dateInRecess.endDate)}). Te
            sugerimos elegir una fecha de semana lectiva.
          </div>
        </div>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {periods.map((period) => (
          <div
            key={period.periodNumber}
            className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-xs"
          >
            <div className="flex items-center justify-between font-semibold text-slate-900">
              <span>Periodo {period.periodNumber}</span>
              <span className="text-indigo-700">{period.instructionalWeeks} sem.</span>
            </div>
            <div className="mt-1 text-slate-600">{period.dateRangeLabel}</div>
            {period.recessLabels.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {period.recessLabels.map((label) => (
                  <span
                    key={label}
                    className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-900"
                  >
                    -{period.recessWeeks} sem. {label}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
