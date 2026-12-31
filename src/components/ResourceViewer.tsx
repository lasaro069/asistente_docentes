"use client";

import { useState } from "react";
import { CheckCircle2, Download, FileText, Pencil, Printer, Trash2, AlertTriangle } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase";
import type { AnyResource } from "@/schemas/allResources";
import { DuaViewer } from "./DuaViewer";
import { PlaneacionViewer } from "./PlaneacionViewer";
import { PlannerViewer } from "./planner/PlannerViewer";
import { RubricaViewer } from "./RubricaViewer";
import { SeguimientoViewer } from "./SeguimientoViewer";
import { TallerViewer } from "./TallerViewer";

interface ResourceViewerProps {
  resource: AnyResource;
  resourceId?: string | null;
  saved?: boolean;
  saveWarning?: string | null;
  meta?: {
    grade: number;
    area: string;
    topic: string;
  };
  onEdit?: () => void;
  onDelete?: () => void;
}

export function ResourceViewer({
  resource,
  resourceId,
  saved,
  saveWarning,
  meta,
  onEdit,
  onDelete,
}: ResourceViewerProps) {
  const [downloading, setDownloading] = useState<"pdf" | "docx" | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  async function handleDownload(format: "pdf" | "docx") {
    setDownloading(format);
    setExportError(null);
    try {
      const { data: sessionData } =
        (await getBrowserSupabase()?.auth.getSession()) ?? { data: null };
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error("Debes iniciar sesión para descargar.");

      const response = resourceId
        ? await fetch(`/api/resources/${resourceId}/export?format=${format}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
        : await fetch("/api/resources/export", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              tipoRecurso: resource.tipoRecurso,
              contenido: resource.contenido,
              grado: meta?.grade ?? resource.contenido.grado,
              area: meta?.area ?? resource.contenido.area,
              tema: meta?.topic ?? resource.contenido.titulo,
              format,
            }),
          });

      if (!response.ok) {
        const err = await response.json().catch(() => null);
        throw new Error(err?.error ?? "No se pudo exportar el archivo.");
      }

      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") ?? "";
      const match = disposition.match(/filename="([^"]+)"/i);
      const filename = match?.[1] ?? `recurso.${format}`;

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "Error al exportar.");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2 text-sm">
          {saved === true && (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Guardado en tu biblioteca
            </span>
          )}
          {saved === false && (
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {saveWarning ?? "Generado sin guardar en BD (puedes exportarlo ahora)"}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={downloading !== null}
            onClick={() => handleDownload("pdf")}
            className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {downloading === "pdf" ? "Generando PDF…" : "Descargar PDF"}
          </button>
          <button
            type="button"
            disabled={downloading !== null}
            onClick={() => handleDownload("docx")}
            className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            {downloading === "docx" ? "Generando DOCX…" : "Descargar DOCX"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Imprimir
          </button>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Eliminar
            </button>
          )}
        </div>
      </div>

      {exportError && (
        <p className="no-print rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {exportError}
        </p>
      )}

      {resource.tipoRecurso === "planeacion" && (
        <PlaneacionViewer planeacion={resource.contenido} />
      )}
      {resource.tipoRecurso === "taller" && <TallerViewer taller={resource.contenido} />}
      {resource.tipoRecurso === "rubrica" && <RubricaViewer rubrica={resource.contenido} />}
      {resource.tipoRecurso === "seguimiento" && (
        <SeguimientoViewer seguimiento={resource.contenido} />
      )}
      {resource.tipoRecurso === "dua" && <DuaViewer dua={resource.contenido} />}
      {(resource.tipoRecurso === "planeador_diario" ||
        resource.tipoRecurso === "planeador_semanal" ||
        resource.tipoRecurso === "planeador_mensual" ||
        resource.tipoRecurso === "planeador_anual") && (
        <PlannerViewer resource={resource} />
      )}
    </div>
  );
}
