"use client";

import { useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { AREAS } from "@/schemas/pedagogicalSchemas";
import type { GenerateInput } from "./useGenerateResource";

interface GeneratorFormProps {
  loading: boolean;
  onSubmit: (input: GenerateInput) => void;
}

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:opacity-60";

export function GeneratorForm({ loading, onSubmit }: GeneratorFormProps) {
  const [grado, setGrado] = useState(3);
  const [area, setArea] = useState<(typeof AREAS)[number]>(AREAS[0]);
  const [tema, setTema] = useState("");
  const [duracionMinutos, setDuracionMinutos] = useState(60);
  const [contextoAdicional, setContextoAdicional] = useState("");
  const [materialReciclable, setMaterialReciclable] = useState(true);
  const [incluirAdaptacionDUA, setIncluirAdaptacionDUA] = useState(true);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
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
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Grado
          <select
            className={`${inputClass} mt-1`}
            value={grado}
            disabled={loading}
            onChange={(e) => setGrado(Number(e.target.value))}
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
        {loading ? "Generando…" : "Generar planeación"}
      </button>
    </form>
  );
}
