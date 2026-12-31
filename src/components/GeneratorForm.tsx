"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { AREAS, type TipoRecurso } from "@/schemas/pedagogicalSchemas";
import type { GenerateInput } from "./useGenerateResource";

interface GeneratorFormProps {
  loading: boolean;
  defaultGrade?: number | null;
  onSubmit: (input: GenerateInput) => void;
}

const RESOURCE_OPTIONS: Array<{
  value: TipoRecurso;
  label: string;
  hint: string;
  cta: string;
}> = [
  {
    value: "planeacion",
    label: "Planeación de clase",
    hint: "5 fases (Exploración a Valoración), DBA y DUA",
    cta: "Generar planeación",
  },
  {
    value: "taller",
    label: "Taller / Guía",
    hint: "Actividades imprimibles listas para estudiantes",
    cta: "Generar taller",
  },
  {
    value: "rubrica",
    label: "Rúbrica SIEE",
    hint: "Niveles Superior, Alto, Básico y Bajo (Decreto 1290)",
    cta: "Generar rúbrica",
  },
  {
    value: "dua",
    label: "Adaptaciones DUA / PIAR",
    hint: "Ajustes razonables y actividades de bajo costo",
    cta: "Generar guía DUA",
  },
];

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:opacity-60";

export function GeneratorForm({ loading, defaultGrade, onSubmit }: GeneratorFormProps) {
  const [tipoRecurso, setTipoRecurso] = useState<TipoRecurso>("planeacion");
  const [grado, setGrado] = useState<number>(defaultGrade ?? 3);
  const gradeTouched = useRef(false);
  const [area, setArea] = useState<(typeof AREAS)[number]>(AREAS[0]);
  const [tema, setTema] = useState("");
  const [duracionMinutos, setDuracionMinutos] = useState(60);
  const [contextoAdicional, setContextoAdicional] = useState("");
  const [materialReciclable, setMaterialReciclable] = useState(true);
  const [incluirAdaptacionDUA, setIncluirAdaptacionDUA] = useState(true);

  useEffect(() => {
    if (defaultGrade && !gradeTouched.current) {
      Promise.resolve().then(() => setGrado(defaultGrade));
    }
  }, [defaultGrade]);

  const activeOption =
    RESOURCE_OPTIONS.find((opt) => opt.value === tipoRecurso) ?? RESOURCE_OPTIONS[0];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
      tipoRecurso,
      grado,
      area,
      tema,
      duracionMinutos,
      contextoAdicional: contextoAdicional.trim() || undefined,
      materialReciclable,
      incluirAdaptacionDUA,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="no-print space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">Tipo de recurso</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {RESOURCE_OPTIONS.map((option) => {
            const selected = tipoRecurso === option.value;
            return (
              <button
                key={option.value}
                type="button"
                disabled={loading}
                onClick={() => setTipoRecurso(option.value)}
                className={`rounded-lg border p-3 text-left transition-colors disabled:opacity-60 ${
                  selected
                    ? "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="text-sm font-semibold text-slate-900">{option.label}</div>
                <div className="text-xs text-slate-600">{option.hint}</div>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Grado
          <select
            className={`${inputClass} mt-1`}
            value={grado}
            disabled={loading}
            onChange={(e) => {
              gradeTouched.current = true;
              setGrado(Number(e.target.value));
            }}
          >
            {[1, 2, 3, 4, 5].map((g) => (
              <option key={g} value={g}>
                {g}.°
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Área
          <select
            className={`${inputClass} mt-1`}
            value={area}
            disabled={loading}
            onChange={(e) => setArea(e.target.value as (typeof AREAS)[number])}
          >
            {AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        Tema de la clase
        <input
          type="text"
          required
          minLength={3}
          maxLength={200}
          className={`${inputClass} mt-1`}
          placeholder="Ej. Fracciones como parte de un todo"
          value={tema}
          disabled={loading}
          onChange={(e) => setTema(e.target.value)}
        />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Duración (minutos)
        <input
          type="number"
          min={15}
          max={240}
          step={5}
          className={`${inputClass} mt-1`}
          value={duracionMinutos}
          disabled={loading}
          onChange={(e) => setDuracionMinutos(Number(e.target.value))}
        />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Contexto adicional (opcional)
        <textarea
          rows={3}
          maxLength={1000}
          className={`${inputClass} mt-1`}
          placeholder="Ej. Grupo de 30 estudiantes, aula rural sin proyector"
          value={contextoAdicional}
          disabled={loading}
          onChange={(e) => setContextoAdicional(e.target.value)}
        />
      </label>

      <div className="flex flex-col gap-2 text-sm text-slate-700">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={materialReciclable}
            disabled={loading}
            onChange={(e) => setMaterialReciclable(e.target.checked)}
          />
          Usar material reciclable o de bajo costo
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={incluirAdaptacionDUA}
            disabled={loading}
            onChange={(e) => setIncluirAdaptacionDUA(e.target.checked)}
          />
          Incluir adaptaciones DUA / PIAR
        </label>
      </div>

      <button
        type="submit"
        disabled={loading || tema.trim().length < 3}
        className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        {loading ? "Generando…" : activeOption.cta}
      </button>
    </form>
  );
}
