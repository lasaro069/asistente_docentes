"use client";

import { useState, type FormEvent } from "react";
import { Save, X } from "lucide-react";
import type { AnyResource } from "@/schemas/allResources";

interface ResourceEditorProps {
  topic: string;
  resource: AnyResource;
  saving: boolean;
  onSave: (payload: { topic: string; content: AnyResource["contenido"] }) => void;
  onCancel: () => void;
}

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

export function ResourceEditor({
  topic: initialTopic,
  resource,
  saving,
  onSave,
  onCancel,
}: ResourceEditorProps) {
  const [topic, setTopic] = useState(initialTopic);
  const [titulo, setTitulo] = useState(resource.contenido.titulo);
  const [objetivo, setObjetivo] = useState(
    resource.tipoRecurso === "planeacion" ? resource.contenido.objetivoAprendizaje : "",
  );
  const [estandar, setEstandar] = useState(
    resource.tipoRecurso === "planeacion" ? resource.contenido.estandarBasico : "",
  );
  const [instrucciones, setInstrucciones] = useState(
    resource.tipoRecurso === "taller" ? resource.contenido.instrucciones : "",
  );
  const [criterios, setCriterios] = useState(
    resource.tipoRecurso === "rubrica" ? resource.contenido.criterios : [],
  );
  const [seguimientoProposito, setSeguimientoProposito] = useState(
    resource.tipoRecurso === "seguimiento"
      ? resource.contenido.propositoEducacionInicial
      : "",
  );
  const [seguimientoActividad, setSeguimientoActividad] = useState(
    resource.tipoRecurso === "seguimiento" ? resource.contenido.actividadRectora : "",
  );
  const [diarioTema, setDiarioTema] = useState(
    resource.tipoRecurso === "planeador_diario" ? resource.contenido.tema : "",
  );
  const [diarioObjetivo, setDiarioObjetivo] = useState(
    resource.tipoRecurso === "planeador_diario"
      ? resource.contenido.planeacion.objetivoAprendizaje
      : "",
  );
  const [semanalUnidad, setSemanalUnidad] = useState(
    resource.tipoRecurso === "planeador_semanal" ? resource.contenido.unidad : "",
  );
  const [semanalMeta, setSemanalMeta] = useState(
    resource.tipoRecurso === "planeador_semanal" ? resource.contenido.metaSemanal : "",
  );
  const [mensualProposito, setMensualProposito] = useState(
    resource.tipoRecurso === "planeador_mensual"
      ? resource.contenido.propositoMensual
      : "",
  );
  const [mensualProducto, setMensualProducto] = useState(
    resource.tipoRecurso === "planeador_mensual"
      ? resource.contenido.productoMensual
      : "",
  );
  const [anualEnfoque, setAnualEnfoque] = useState(
    resource.tipoRecurso === "planeador_anual" ? resource.contenido.enfoqueAnual : "",
  );
  const [anualDua, setAnualDua] = useState(
    resource.tipoRecurso === "planeador_anual"
      ? resource.contenido.estrategiaDUAAnual
      : "",
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    let updatedContent: AnyResource["contenido"];
    if (resource.tipoRecurso === "planeacion") {
      updatedContent = {
        ...resource.contenido,
        titulo: titulo.trim(),
        tema: topic.trim(),
        objetivoAprendizaje: objetivo.trim(),
        estandarBasico: estandar.trim(),
      };
    } else if (resource.tipoRecurso === "taller") {
      updatedContent = {
        ...resource.contenido,
        titulo: titulo.trim(),
        instrucciones: instrucciones.trim(),
      };
    } else if (resource.tipoRecurso === "rubrica") {
      updatedContent = {
        ...resource.contenido,
        titulo: titulo.trim(),
        criterios,
      };
    } else if (resource.tipoRecurso === "seguimiento") {
      updatedContent = {
        ...resource.contenido,
        titulo: titulo.trim(),
        propositoEducacionInicial: seguimientoProposito.trim(),
        actividadRectora: seguimientoActividad.trim(),
      };
    } else if (resource.tipoRecurso === "planeador_diario") {
      updatedContent = {
        ...resource.contenido,
        titulo: titulo.trim(),
        tema: diarioTema.trim(),
        planeacion: {
          ...resource.contenido.planeacion,
          tema: diarioTema.trim(),
          objetivoAprendizaje: diarioObjetivo.trim(),
        },
      };
    } else if (resource.tipoRecurso === "planeador_semanal") {
      updatedContent = {
        ...resource.contenido,
        titulo: titulo.trim(),
        unidad: semanalUnidad.trim(),
        metaSemanal: semanalMeta.trim(),
      };
    } else if (resource.tipoRecurso === "planeador_mensual") {
      updatedContent = {
        ...resource.contenido,
        titulo: titulo.trim(),
        propositoMensual: mensualProposito.trim(),
        productoMensual: mensualProducto.trim(),
      };
    } else if (resource.tipoRecurso === "planeador_anual") {
      updatedContent = {
        ...resource.contenido,
        titulo: titulo.trim(),
        enfoqueAnual: anualEnfoque.trim(),
        estrategiaDUAAnual: anualDua.trim(),
      };
    } else {
      updatedContent = {
        ...resource.contenido,
        titulo: titulo.trim(),
      };
    }

    onSave({ topic: topic.trim(), content: updatedContent });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="no-print space-y-4 rounded-xl border border-indigo-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Editar recurso</h3>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          Cancelar
        </button>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        Tema (biblioteca)
        <input
          type="text"
          required
          minLength={3}
          maxLength={200}
          className={`${inputClass} mt-1`}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Título del documento
        <input
          type="text"
          required
          className={`${inputClass} mt-1`}
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
        />
      </label>

      {resource.tipoRecurso === "planeacion" && (
        <>
          <label className="block text-sm font-medium text-slate-700">
            Objetivo de aprendizaje
            <textarea
              rows={3}
              required
              className={`${inputClass} mt-1`}
              value={objetivo}
              onChange={(e) => setObjetivo(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Estándar básico de competencia
            <textarea
              rows={2}
              required
              className={`${inputClass} mt-1`}
              value={estandar}
              onChange={(e) => setEstandar(e.target.value)}
            />
          </label>
        </>
      )}

      {resource.tipoRecurso === "taller" && (
        <label className="block text-sm font-medium text-slate-700">
          Instrucciones
          <textarea
            rows={3}
            required
            className={`${inputClass} mt-1`}
            value={instrucciones}
            onChange={(e) => setInstrucciones(e.target.value)}
          />
        </label>
      )}

      {resource.tipoRecurso === "rubrica" && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">Criterios de evaluación</p>
          {criterios.map((c, idx) => (
            <div key={idx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <input
                type="text"
                required
                className={inputClass}
                value={c.criterio}
                onChange={(e) =>
                  setCriterios((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, criterio: e.target.value } : item)),
                  )
                }
              />
              <div className="grid gap-2 sm:grid-cols-2">
                {(["superior", "alto", "basico", "bajo"] as const).map((level) => (
                  <label key={level} className="block text-xs font-medium capitalize text-slate-600">
                    {level}
                    <textarea
                      rows={2}
                      required
                      className={`${inputClass} mt-1`}
                      value={c[level]}
                      onChange={(e) =>
                        setCriterios((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, [level]: e.target.value } : item,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {resource.tipoRecurso === "seguimiento" && (
        <>
          <label className="block text-sm font-medium text-slate-700">
            Propósito de la educación inicial
            <textarea
              rows={3}
              required
              className={`${inputClass} mt-1`}
              value={seguimientoProposito}
              onChange={(e) => setSeguimientoProposito(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Actividad rectora priorizada
            <input
              type="text"
              required
              className={`${inputClass} mt-1`}
              value={seguimientoActividad}
              onChange={(e) => setSeguimientoActividad(e.target.value)}
            />
          </label>
        </>
      )}

      {resource.tipoRecurso === "planeador_diario" && (
        <>
          <label className="block text-sm font-medium text-slate-700">
            Tema de la sesión
            <input
              type="text"
              required
              className={`${inputClass} mt-1`}
              value={diarioTema}
              onChange={(e) => setDiarioTema(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Objetivo de aprendizaje
            <textarea
              rows={3}
              required
              className={`${inputClass} mt-1`}
              value={diarioObjetivo}
              onChange={(e) => setDiarioObjetivo(e.target.value)}
            />
          </label>
        </>
      )}

      {resource.tipoRecurso === "planeador_semanal" && (
        <>
          <label className="block text-sm font-medium text-slate-700">
            Unidad semanal
            <input
              type="text"
              required
              className={`${inputClass} mt-1`}
              value={semanalUnidad}
              onChange={(e) => setSemanalUnidad(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Meta semanal
            <textarea
              rows={3}
              required
              className={`${inputClass} mt-1`}
              value={semanalMeta}
              onChange={(e) => setSemanalMeta(e.target.value)}
            />
          </label>
        </>
      )}

      {resource.tipoRecurso === "planeador_mensual" && (
        <>
          <label className="block text-sm font-medium text-slate-700">
            Propósito mensual
            <textarea
              rows={3}
              required
              className={`${inputClass} mt-1`}
              value={mensualProposito}
              onChange={(e) => setMensualProposito(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Producto mensual
            <textarea
              rows={2}
              required
              className={`${inputClass} mt-1`}
              value={mensualProducto}
              onChange={(e) => setMensualProducto(e.target.value)}
            />
          </label>
        </>
      )}

      {resource.tipoRecurso === "planeador_anual" && (
        <>
          <label className="block text-sm font-medium text-slate-700">
            Enfoque anual
            <textarea
              rows={3}
              required
              className={`${inputClass} mt-1`}
              value={anualEnfoque}
              onChange={(e) => setAnualEnfoque(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Estrategia DUA / PIAR anual
            <textarea
              rows={3}
              required
              className={`${inputClass} mt-1`}
              value={anualDua}
              onChange={(e) => setAnualDua(e.target.value)}
            />
          </label>
        </>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? "Guardando…" : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}
