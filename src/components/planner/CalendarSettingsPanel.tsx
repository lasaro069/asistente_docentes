"use client";

import { useState } from "react";
import { CalendarDays, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import {
  createDefaultCalendarConfig,
  formatSpanishDateRange,
  getMondayOfWeek,
  normalizeRecessEndDate,
  type AcademicCalendarConfig,
  type ProjectedCalendar,
} from "@/lib/academicCalendar";

interface CalendarSettingsPanelProps {
  calendarConfig: AcademicCalendarConfig;
  projection: ProjectedCalendar;
  disabled?: boolean;
  defaultExpanded?: boolean;
  onChangeCalendarConfig: (next: AcademicCalendarConfig) => void;
}

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:opacity-60";

export function CalendarSettingsPanel({
  calendarConfig,
  projection,
  disabled = false,
  defaultExpanded = false,
  onChangeCalendarConfig,
}: CalendarSettingsPanelProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  function updateYear(nextYear: number) {
    const safeYear = Math.min(2035, Math.max(2024, nextYear));
    const midWeeks = calendarConfig.recesses.mitadAnio.weeks === 2 ? 2 : 3;
    onChangeCalendarConfig(
      createDefaultCalendarConfig(safeYear, midWeeks, calendarConfig.weeklyHours),
    );
  }

  function updateRecessStart(
    key: "semanaSanta" | "mitadAnio" | "octubre",
    rawDate: string,
  ) {
    if (!rawDate) return;
    const monday = getMondayOfWeek(rawDate);
    const current = calendarConfig.recesses[key];
    onChangeCalendarConfig({
      ...calendarConfig,
      recesses: {
        ...calendarConfig.recesses,
        [key]: {
          ...current,
          startDate: monday,
          endDate: normalizeRecessEndDate(monday, current.weeks),
        },
      },
    });
  }

  function toggleRecess(
    key: "semanaSanta" | "mitadAnio" | "octubre",
    enabled: boolean,
  ) {
    const current = calendarConfig.recesses[key];
    onChangeCalendarConfig({
      ...calendarConfig,
      recesses: {
        ...calendarConfig.recesses,
        [key]: { ...current, enabled },
      },
    });
  }

  function updateMidYearWeeks(weeks: 2 | 3) {
    const current = calendarConfig.recesses.mitadAnio;
    onChangeCalendarConfig({
      ...calendarConfig,
      recesses: {
        ...calendarConfig.recesses,
        mitadAnio: {
          ...current,
          weeks,
          endDate: normalizeRecessEndDate(current.startDate, weeks),
        },
      },
    });
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-700">
          <CalendarDays className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          <span>
            <strong className="text-slate-900">
              Calendario escolar {calendarConfig.academicYear}:
            </strong>{" "}
            {projection.summary.totalInstructionalWeeks} sem. lectivas ·{" "}
            {projection.summary.totalRecessWeeks} sem. de receso descontadas (
            {calendarConfig.weeklyHours} h/sem)
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          {expanded ? (
            <>
              Ocultar
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          ) : (
            <>
              Ajustar fechas
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-4 border-t border-slate-200 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-600">
              Fechas oficiales Colombia precalculadas (Decreto 1075 / 1850 / 1373), ajustables a tu
              Secretaría de Educación.
            </p>
            <button
              type="button"
              disabled={disabled}
              onClick={() => updateYear(calendarConfig.academicYear)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restablecer fechas Colombia
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-xs font-medium text-slate-700">
              Año lectivo
              <select
                className={`${inputClass} mt-1`}
                value={calendarConfig.academicYear}
                disabled={disabled}
                onChange={(e) => updateYear(Number(e.target.value))}
              >
                {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-medium text-slate-700">
              Inicio de clases (lunes)
              <input
                type="date"
                className={`${inputClass} mt-1`}
                disabled={disabled}
                value={calendarConfig.startDate}
                onChange={(e) => {
                  if (!e.target.value) return;
                  onChangeCalendarConfig({
                    ...calendarConfig,
                    startDate: getMondayOfWeek(e.target.value),
                  });
                }}
              />
            </label>

            <label className="block text-xs font-medium text-slate-700">
              Intensidad horaria (h/sem)
              <input
                type="number"
                min={1}
                max={10}
                className={`${inputClass} mt-1`}
                disabled={disabled}
                value={calendarConfig.weeklyHours}
                onChange={(e) =>
                  onChangeCalendarConfig({
                    ...calendarConfig,
                    weeklyHours: Math.min(10, Math.max(1, Number(e.target.value) || 5)),
                  })
                }
              />
            </label>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <label className="flex items-center justify-between gap-2 font-semibold text-slate-800">
                <span>Semana Santa (1 sem.)</span>
                <input
                  type="checkbox"
                  disabled={disabled}
                  checked={calendarConfig.recesses.semanaSanta.enabled}
                  onChange={(e) => toggleRecess("semanaSanta", e.target.checked)}
                />
              </label>
              <input
                type="date"
                className={`${inputClass} mt-2`}
                disabled={disabled || !calendarConfig.recesses.semanaSanta.enabled}
                value={calendarConfig.recesses.semanaSanta.startDate}
                onChange={(e) => updateRecessStart("semanaSanta", e.target.value)}
              />
              <div className="mt-1.5 text-slate-500">
                {formatSpanishDateRange(
                  calendarConfig.recesses.semanaSanta.startDate,
                  calendarConfig.recesses.semanaSanta.endDate,
                )}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <label className="flex items-center justify-between gap-2 font-semibold text-slate-800">
                <span>Mitad de año</span>
                <input
                  type="checkbox"
                  disabled={disabled}
                  checked={calendarConfig.recesses.mitadAnio.enabled}
                  onChange={(e) => toggleRecess("mitadAnio", e.target.checked)}
                />
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <select
                  className={inputClass}
                  disabled={disabled || !calendarConfig.recesses.mitadAnio.enabled}
                  value={calendarConfig.recesses.mitadAnio.weeks}
                  onChange={(e) =>
                    updateMidYearWeeks(Number(e.target.value) === 2 ? 2 : 3)
                  }
                >
                  <option value={2}>2 semanas</option>
                  <option value={3}>3 semanas</option>
                </select>
                <input
                  type="date"
                  className={inputClass}
                  disabled={disabled || !calendarConfig.recesses.mitadAnio.enabled}
                  value={calendarConfig.recesses.mitadAnio.startDate}
                  onChange={(e) => updateRecessStart("mitadAnio", e.target.value)}
                />
              </div>
              <div className="mt-1.5 text-slate-500">
                {formatSpanishDateRange(
                  calendarConfig.recesses.mitadAnio.startDate,
                  calendarConfig.recesses.mitadAnio.endDate,
                )}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <label className="flex items-center justify-between gap-2 font-semibold text-slate-800">
                <span>Receso octubre (1 sem.)</span>
                <input
                  type="checkbox"
                  disabled={disabled}
                  checked={calendarConfig.recesses.octubre.enabled}
                  onChange={(e) => toggleRecess("octubre", e.target.checked)}
                />
              </label>
              <input
                type="date"
                className={`${inputClass} mt-2`}
                disabled={disabled || !calendarConfig.recesses.octubre.enabled}
                value={calendarConfig.recesses.octubre.startDate}
                onChange={(e) => updateRecessStart("octubre", e.target.value)}
              />
              <div className="mt-1.5 text-slate-500">
                {formatSpanishDateRange(
                  calendarConfig.recesses.octubre.startDate,
                  calendarConfig.recesses.octubre.endDate,
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
