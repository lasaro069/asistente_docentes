"use client";

import { Search, X } from "lucide-react";
import { GRADE_OPTIONS, PRESCHOOL_AREAS } from "@/lib/grades";
import { ALL_RESOURCE_TYPES, type AnyResourceType } from "@/schemas/allResources";
import { AREAS } from "@/schemas/pedagogicalSchemas";

export interface ResourceFilterValues {
  tipoRecurso: AnyResourceType | "";
  grado: string;
  area: string;
  q: string;
}

interface ResourceFiltersProps {
  values: ResourceFilterValues;
  onChange: (next: ResourceFilterValues) => void;
  onReset: () => void;
}

const TIPO_LABELS: Record<AnyResourceType, string> = {
  planeacion: "Planeación",
  taller: "Taller / Experiencia",
  rubrica: "Rúbrica SIEE",
  seguimiento: "Seguimiento al desarrollo",
  dua: "DUA / PIAR",
  planeador_diario: "Planeador diario",
  planeador_semanal: "Planeador semanal",
  planeador_mensual: "Planeador mensual",
  planeador_anual: "Planeador anual",
};

const selectClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

export function ResourceFilters({ values, onChange, onReset }: ResourceFiltersProps) {
  const hasFilters = Boolean(values.tipoRecurso || values.grado || values.area || values.q);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-xs font-medium text-slate-600">
          Tipo
          <select
            className={`${selectClass} mt-1`}
            value={values.tipoRecurso}
            onChange={(e) =>
              onChange({ ...values, tipoRecurso: e.target.value as AnyResourceType | "" })
            }
          >
            <option value="">Todos</option>
            {ALL_RESOURCE_TYPES.map((t) => (
              <option key={t} value={t}>
                {TIPO_LABELS[t]}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-medium text-slate-600">
          Grado
          <select
            className={`${selectClass} mt-1`}
            value={values.grado}
            onChange={(e) => onChange({ ...values, grado: e.target.value })}
          >
            <option value="">Todos</option>
            <optgroup label="Preescolar">
              {GRADE_OPTIONS.filter((g) => g.level === "preescolar").map((g) => (
                <option key={g.value} value={String(g.value)}>
                  {g.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Primaria">
              {GRADE_OPTIONS.filter((g) => g.level === "primaria").map((g) => (
                <option key={g.value} value={String(g.value)}>
                  {g.label}
                </option>
              ))}
            </optgroup>
          </select>
        </label>

        <label className="block text-xs font-medium text-slate-600">
          Área / Enfoque
          <select
            className={`${selectClass} mt-1`}
            value={values.area}
            onChange={(e) => onChange({ ...values, area: e.target.value })}
          >
            <option value="">Todas</option>
            <optgroup label="Preescolar (Actividades rectoras)">
              {PRESCHOOL_AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </optgroup>
            <optgroup label="Primaria (Áreas)">
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </optgroup>
          </select>
        </label>

        <label className="block text-xs font-medium text-slate-600">
          Buscar por tema
          <div className="relative mt-1">
            <Search
              className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Ej. fracciones, vocales…"
              value={values.q}
              onChange={(e) => onChange({ ...values, q: e.target.value })}
              className="w-full rounded-md border border-slate-300 bg-white py-2 pl-8 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
        </label>
      </div>

      {hasFilters && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Limpiar filtros
          </button>
        </div>
      )}
    </section>
  );
}
