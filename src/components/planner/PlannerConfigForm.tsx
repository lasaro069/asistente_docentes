"use client";

import type { FormEvent } from "react";
import { Sparkles, Wand2 } from "lucide-react";
import type { AcademicCalendarConfig, ProjectedCalendar } from "@/lib/academicCalendar";
import {
  GRADE_OPTIONS,
  isPreschoolGrade,
  PRESCHOOL_AREAS,
} from "@/lib/grades";
import { AREAS } from "@/schemas/pedagogicalSchemas";
import type { PlannerScope } from "@/schemas/plannerSchemas";
import { CalendarSettingsPanel } from "./CalendarSettingsPanel";

interface PlannerConfigFormProps {
  grado: number;
  area: string;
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
  onChangeArea: (area: string) => void;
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
  { value: "diario", label: "Diario", hint: "1 sesión de clase (5 fases + DUA + SIEE)" },
  { value: "semanal", label: "Semanal", hint: "5 sesiones en una semana lectiva" },
  { value: "mensual", label: "Mensual", hint: "Semanas lectivas reales del mes" },
  { value: "anual", label: "Anual", hint: "40 semanas en 4 periodos (sin recesos)" },
];

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:opacity-60";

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
  const preschool = isPreschoolGrade(grado);
  const availableAreas = preschool ? PRESCHOOL_AREAS : AREAS;
  const instructionalWeeks = projection.weeks.filter(
    (w) => w.kind === "instructional" && w.instructionalWeekNumber !== null,
  );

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
            Planeadores curriculares
          </h2>
          <p className="text-xs text-slate-600">
            Planeaciones diarias, semanales, mensuales y anuales proyectadas sobre el calendario
            escolar colombiano.
          </p>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={onLoadLenguaje1Example}
          className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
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
            disabled={loading}
            onChange={(e) => onChangeGrado(Number(e.target.value))}
          >
            <optgroup label="Educación Inicial / Preescolar">
              {GRADE_OPTIONS.filter((g) => g.level === "preescolar").map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Básica Primaria">
              {GRADE_OPTIONS.filter((g) => g.level === "primaria").map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </optgroup>
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          {preschool ? "Actividad rectora / Enfoque" : "Área"}
          <select
            className={`${inputClass} mt-1`}
            value={area}
            disabled={loading}
            onChange={(e) => onChangeArea(e.target.value)}
          >
            {availableAreas.map((a) => (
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
                disabled={loading}
                onClick={() => onChangeScope(option.value)}
                className={`rounded-lg border p-3 text-left transition-colors disabled:opacity-60 ${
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
              disabled={loading}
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
              disabled={loading}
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
            disabled={loading}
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
            disabled={loading}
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

      <CalendarSettingsPanel
        calendarConfig={calendarConfig}
        projection={projection}
        disabled={loading}
        onChangeCalendarConfig={onChangeCalendarConfig}
      />

      <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
        <label className="block text-sm font-medium text-slate-700">
          Tema o enfoque curricular (opcional)
          <input
            type="text"
            maxLength={200}
            placeholder="Ej. Lectura comprensiva de fábulas, fracciones equivalentes…"
            className={`${inputClass} mt-1`}
            disabled={loading}
            value={temaEnfoque}
            onChange={(e) => onChangeTemaEnfoque(e.target.value)}
          />
        </label>

        <div className="flex flex-wrap gap-6 text-sm text-slate-700">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              disabled={loading}
              checked={materialReciclable}
              onChange={(e) => onChangeMaterialReciclable(e.target.checked)}
            />
            Priorizar material reciclable o de bajo costo
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              disabled={loading}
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
            disabled={loading}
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
