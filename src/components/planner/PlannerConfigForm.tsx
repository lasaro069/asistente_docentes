"use client";

import type { FormEvent } from "react";
import { RotateCcw, Sparkles, Wand2 } from "lucide-react";
import {
  createDefaultCalendarConfig,
  formatSpanishDateRange,
  getMondayOfWeek,
  normalizeRecessEndDate,
  type AcademicCalendarConfig,
  type ProjectedCalendar,
} from "@/lib/academicCalendar";
import { AREAS } from "@/schemas/pedagogicalSchemas";
import type { PlannerScope } from "@/schemas/plannerSchemas";

interface PlannerConfigFormProps {
  grado: number;
  area: (typeof AREAS)[number];
  scope: PlannerScope;
  selectedMonth: string;
  selectedWeekNumber: number;
  selectedDate: string;
  duracionMinutos: number;
  temaEnfoque: string;
  materialReciclable: boolean;
  incluirAdaptacionDUA: boolean;
  contextoAdicional: string;
  loading: boolean;
  calendarConfig: AcademicCalendarConfig;
  projection: ProjectedCalendar;
  onChangeGrado: (grado: number) => void;
  onChangeArea: (area: (typeof AREAS)[number]) => void;
  onChangeScope: (scope: PlannerScope) => void;
  onChangeSelectedMonth: (monthKey: string) => void;
  onChangeSelectedWeekNumber: (weekNumber: number) => void;
  onChangeSelectedDate: (date: string) => void;
  onChangeDuracionMinutos: (minutes: number) => void;
  onChangeTemaEnfoque: (tema: string) => void;
  onChangeMaterialReciclable: (value: boolean) => void;
  onChangeIncluirAdaptacionDUA: (value: boolean) => void;
  onChangeContextoAdicional: (value: string) => void;
  onChangeCalendarConfig: (next: AcademicCalendarConfig) => void;
  onLoadLenguaje1Example: () => void;
  onGenerate: () => void;
}

const SCOPE_OPTIONS: Array<{
  value: PlannerScope;
  label: string;
  hint: string;
}> = [
  { value: "diario", label: "Diario", hint: "1 sesión de clase (5 fases + DUA)" },
  { value: "semanal", label: "Semanal", hint: "5 sesiones en una semana lectiva" },
  { value: "mensual", label: "Mensual", hint: "Semanas lectivas reales del mes" },
  { value: "anual", label: "Anual", hint: "40 semanas en 4 periodos (sin recesos)" },
];

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

export function PlannerConfigForm({
  grado,
  area,
  scope,
  selectedMonth,
  selectedWeekNumber,
  selectedDate,
  duracionMinutos,
  temaEnfoque,
  materialReciclable,
  incluirAdaptacionDUA,
  contextoAdicional,
  loading,
  calendarConfig,
  projection,
  onChangeGrado,
  onChangeArea,
  onChangeScope,
  onChangeSelectedMonth,
  onChangeSelectedWeekNumber,
  onChangeSelectedDate,
  onChangeDuracionMinutos,
  onChangeTemaEnfoque,
  onChangeMaterialReciclable,
  onChangeIncluirAdaptacionDUA,
  onChangeContextoAdicional,
  onChangeCalendarConfig,
  onLoadLenguaje1Example,
  onGenerate,
}: PlannerConfigFormProps) {
  const instructionalWeeks = projection.weeks.filter(
    (w) => w.kind === "instructional" && w.instructionalWeekNumber !== null,
  );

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

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onGenerate();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="no-print space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Configurar planeador curricular
          </h2>
          <p className="text-xs text-slate-600">
            Proyecta los tiempos reales descontando Semana Santa, mitad de año y octubre.
          </p>
        </div>
        <button
          type="button"
          onClick={onLoadLenguaje1Example}
          className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Ver ejemplo guía: Lenguaje 1.°
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Grado
          <select
            className={`${inputClass} mt-1`}
            value={grado}
            onChange={(e) => onChangeGrado(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((g) => (
              <option key={g} value={g}>
                {g}.° de primaria
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Área
          <select
            className={`${inputClass} mt-1`}
            value={area}
            onChange={(e) => onChangeArea(e.target.value as (typeof AREAS)[number])}
          >
            {AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">
          Tipo de planeador
        </legend>
        <div className="grid gap-2 sm:grid-cols-4">
          {SCOPE_OPTIONS.map((option) => {
            const selected = scope === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onChangeScope(option.value)}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  selected
                    ? "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="text-sm font-semibold text-slate-900">
                  {option.label}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">{option.hint}</div>
              </button>
            );
          })}
        </div>
      </fieldset>

      {scope === "diario" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Fecha de la sesión
            <input
              type="date"
              className={`${inputClass} mt-1`}
              value={selectedDate}
              onChange={(e) => onChangeSelectedDate(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Duración de la clase (minutos)
            <input
              type="number"
              min={15}
              max={240}
              step={5}
              className={`${inputClass} mt-1`}
              value={duracionMinutos}
              onChange={(e) => onChangeDuracionMinutos(Number(e.target.value) || 60)}
            />
          </label>
        </div>
      )}

      {scope === "semanal" && (
        <label className="block text-sm font-medium text-slate-700">
          Semana lectiva proyectada
          <select
            className={`${inputClass} mt-1`}
            value={selectedWeekNumber}
            onChange={(e) => onChangeSelectedWeekNumber(Number(e.target.value))}
          >
            {instructionalWeeks.map((week) => (
              <option
                key={week.instructionalWeekNumber}
                value={week.instructionalWeekNumber ?? 1}
              >
                Semana {week.instructionalWeekNumber} ({week.dateRangeLabel}) · Periodo{" "}
                {week.periodNumber}
              </option>
            ))}
          </select>
        </label>
      )}

      {scope === "mensual" && (
        <label className="block text-sm font-medium text-slate-700">
          Mes proyectado
          <select
            className={`${inputClass} mt-1`}
            value={selectedMonth}
            onChange={(e) => onChangeSelectedMonth(e.target.value)}
          >
            {projection.months.map((month) => (
              <option key={month.key} value={month.key}>
                {month.monthName} {month.year} · {month.instructionalWeeks} sem. lectivas
                {month.recessWeeks > 0
                  ? ` (${month.recessWeeks} sem. receso descontada)`
                  : ""}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Proyección de calendario y descuento de vacaciones
            </h3>
            <p className="text-xs text-slate-600">
              Fechas oficiales Colombia precalculadas (Decreto 1075 / 1850 / 1373), ajustables
              a tu Secretaría de Educación.
            </p>
          </div>
          <button
            type="button"
            onClick={() => updateYear(calendarConfig.academicYear)}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
                checked={calendarConfig.recesses.semanaSanta.enabled}
                onChange={(e) => toggleRecess("semanaSanta", e.target.checked)}
              />
            </label>
            <input
              type="date"
              className={`${inputClass} mt-2`}
              disabled={!calendarConfig.recesses.semanaSanta.enabled}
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
                checked={calendarConfig.recesses.mitadAnio.enabled}
                onChange={(e) => toggleRecess("mitadAnio", e.target.checked)}
              />
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <select
                className={inputClass}
                disabled={!calendarConfig.recesses.mitadAnio.enabled}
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
                disabled={!calendarConfig.recesses.mitadAnio.enabled}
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
                checked={calendarConfig.recesses.octubre.enabled}
                onChange={(e) => toggleRecess("octubre", e.target.checked)}
              />
            </label>
            <input
              type="date"
              className={`${inputClass} mt-2`}
              disabled={!calendarConfig.recesses.octubre.enabled}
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

      <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
        <label className="block text-sm font-medium text-slate-700">
          Tema o enfoque curricular (opcional)
          <input
            type="text"
            maxLength={200}
            placeholder="Ej. Lectura comprensiva de fábulas, fracciones equivalentes…"
            className={`${inputClass} mt-1`}
            value={temaEnfoque}
            onChange={(e) => onChangeTemaEnfoque(e.target.value)}
          />
        </label>

        <div className="flex flex-wrap gap-6 text-sm text-slate-700">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={materialReciclable}
              onChange={(e) => onChangeMaterialReciclable(e.target.checked)}
            />
            Priorizar material reciclable o de bajo costo
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={incluirAdaptacionDUA}
              onChange={(e) => onChangeIncluirAdaptacionDUA(e.target.checked)}
            />
            Incluir adaptaciones DUA y ajustes PIAR
          </label>
        </div>

        <label className="block text-sm font-medium text-slate-700">
          Contexto adicional del aula (opcional)
          <textarea
            rows={2}
            maxLength={1000}
            placeholder="Ej. Grupo rural multigrado, 2 estudiantes con apoyo visual…"
            className={`${inputClass} mt-1`}
            value={contextoAdicional}
            onChange={(e) => onChangeContextoAdicional(e.target.value)}
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
        >
          <Wand2 className="h-4 w-4" aria-hidden="true" />
          {loading
            ? `Generando planeador ${scope}…`
            : `Generar planeador ${scope} con IA`}
        </button>
      </div>
    </form>
  );
}
