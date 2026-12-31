"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
import {
  GRADE_OPTIONS,
  isPreschoolGrade,
  PRESCHOOL_AREAS,
} from "@/lib/grades";
import { AREAS, areasForGrade, assessmentForGrade, type TipoRecurso } from "@/schemas/pedagogicalSchemas";
import type { GenerateInput } from "./useGenerateResource";

interface GeneratorFormProps {
  loading: boolean;
  defaultGrade?: number | null;
  onSubmit: (input: GenerateInput) => void;
}

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:opacity-60";

export function GeneratorForm({ loading, defaultGrade, onSubmit }: GeneratorFormProps) {
  const initialGrade =
    typeof defaultGrade === "number" ? defaultGrade : 3;
  const [tipoRecurso, setTipoRecurso] = useState<TipoRecurso>("taller");
  const [grado, setGrado] = useState<number>(initialGrade);
  const gradeTouched = useRef(false);
  const [area, setArea] = useState<string>(
    isPreschoolGrade(initialGrade) ? PRESCHOOL_AREAS[0] : AREAS[0],
  );
  const [tema, setTema] = useState("");
  const [duracionMinutos, setDuracionMinutos] = useState(60);
  const [contextoAdicional, setContextoAdicional] = useState("");
  const [materialReciclable, setMaterialReciclable] = useState(true);
  const [incluirAdaptacionDUA, setIncluirAdaptacionDUA] = useState(true);

  useEffect(() => {
    if (typeof defaultGrade === "number" && !gradeTouched.current) {
      Promise.resolve().then(() => {
        setGrado(defaultGrade);
        setArea((prev) => {
          const preschool = isPreschoolGrade(defaultGrade);
          if (preschool && !(PRESCHOOL_AREAS as readonly string[]).includes(prev)) {
            return PRESCHOOL_AREAS[0];
          }
          if (!preschool && !(AREAS as readonly string[]).includes(prev)) {
            return AREAS[0];
          }
          return prev;
        });
        setTipoRecurso((prev) => {
          const preschool = isPreschoolGrade(defaultGrade);
          if (preschool && prev === "rubrica") return "seguimiento";
          if (!preschool && prev === "seguimiento") return "rubrica";
          return prev;
        });
      });
    }
  }, [defaultGrade]);

  const preschool = isPreschoolGrade(grado);
  const availableAreas = areasForGrade(grado);

  const materialOptions: Array<{
    value: TipoRecurso;
    label: string;
    hint: string;
    cta: string;
  }> = [
    {
      value: "taller",
      label: preschool ? "Experiencia / Ficha lúdica" : "Taller / Guía",
      hint: preschool
        ? "Actividades sensoriales y lúdicas para primera infancia"
        : "Actividades imprimibles listas para estudiantes",
      cta: preschool ? "Generar experiencia" : "Generar taller",
    },
    assessmentForGrade(grado) === "seguimiento"
      ? {
          value: "seguimiento",
          label: "Seguimiento al desarrollo",
          hint: "Valoración cualitativa integral (Documento 25 MEN)",
          cta: "Generar guía de seguimiento",
        }
      : {
          value: "rubrica",
          label: "Rúbrica SIEE",
          hint: "Niveles Superior, Alto, Básico y Bajo (Decreto 1290)",
          cta: "Generar rúbrica",
        },
    {
      value: "planeacion",
      label: "Planeación de clase",
      hint: "Una clase organizada en cinco fases",
      cta: "Generar planeación",
    },
    {
      value: "dua",
      label: "Adaptaciones DUA / PIAR",
      hint: "Ajustes razonables y actividades de bajo costo",
      cta: "Generar guía DUA",
    },
  ];

  const activeOption =
    materialOptions.find((opt) => opt.value === tipoRecurso) ?? materialOptions[0];

  function handleGradeChange(nextGrade: number) {
    gradeTouched.current = true;
    const nextPreschool = isPreschoolGrade(nextGrade);
    setGrado(nextGrade);

    if (nextPreschool && tipoRecurso === "rubrica") {
      setTipoRecurso("seguimiento");
    } else if (!nextPreschool && tipoRecurso === "seguimiento") {
      setTipoRecurso("rubrica");
    }

    if (nextPreschool && !(PRESCHOOL_AREAS as readonly string[]).includes(area)) {
      setArea(PRESCHOOL_AREAS[0]);
    } else if (!nextPreschool && !(AREAS as readonly string[]).includes(area)) {
      setArea(AREAS[0]);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
      tipoRecurso,
      grado,
      area: area as GenerateInput["area"],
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Materiales de aula</h2>
          <p className="text-xs text-slate-600">
            Crea planeaciones de clase, talleres, guías lúdicas, rúbricas SIEE, seguimiento cualitativo (Preescolar) o
            adaptaciones DUA / PIAR.
          </p>
        </div>
        <Link
          href="/planeadores"
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
        >
          ¿Buscas una planeación diaria, semanal, mensual o anual? Ir a Planeadores →
        </Link>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">Tipo de material</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {materialOptions.map((option) => {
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
                <div className="mt-0.5 text-xs text-slate-600">{option.hint}</div>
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
            onChange={(e) => handleGradeChange(Number(e.target.value))}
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
            onChange={(e) => setArea(e.target.value)}
          >
            {availableAreas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        {preschool ? "Tema o experiencia central" : "Tema de la clase"}
        <input
          type="text"
          required
          minLength={3}
          maxLength={200}
          className={`${inputClass} mt-1`}
          placeholder={
            preschool
              ? "Ej. Los sonidos de la naturaleza, exploración con texturas"
              : "Ej. Fracciones como parte de un todo"
          }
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
          onChange={(e) => setDuracionMinutos(Number(e.target.value) || 60)}
        />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Contexto adicional (opcional)
        <textarea
          rows={3}
          maxLength={1000}
          className={`${inputClass} mt-1`}
          placeholder="Ej. Grupo de 25 niños, aula rural con materiales naturales"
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
