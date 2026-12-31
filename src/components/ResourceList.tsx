"use client";

import Link from "next/link";
import { Download, Eye, FileText, Trash2 } from "lucide-react";
import { formatGradeLabel } from "@/lib/grades";
import type { AnyResourceType } from "@/schemas/allResources";

export interface ResourceListItem {
  id: string;
  resource_type: AnyResourceType;
  grade: number;
  area: string;
  topic: string;
  created_at: string;
  updated_at: string;
}

const BADGE_MAP: Record<AnyResourceType, { label: string; style: string }> = {
  planeacion: { label: "Planeación", style: "bg-indigo-50 text-indigo-700" },
  taller: { label: "Taller / Experiencia", style: "bg-sky-50 text-sky-700" },
  rubrica: { label: "Rúbrica SIEE", style: "bg-violet-50 text-violet-700" },
  seguimiento: { label: "Seguimiento", style: "bg-teal-50 text-teal-800" },
  dua: { label: "DUA / PIAR", style: "bg-emerald-50 text-emerald-700" },
  planeador_diario: { label: "Plan. Diario", style: "bg-amber-50 text-amber-800" },
  planeador_semanal: { label: "Plan. Semanal", style: "bg-orange-50 text-orange-800" },
  planeador_mensual: { label: "Plan. Mensual", style: "bg-teal-50 text-teal-800" },
  planeador_anual: { label: "Plan. Anual", style: "bg-purple-50 text-purple-800" },
};

interface ResourceListProps {
  items: ResourceListItem[];
  busyId: string | null;
  onExport: (id: string, format: "pdf" | "docx") => void;
  onDelete: (id: string, topic: string) => void;
}

export function ResourceList({ items, busyId, onExport, onDelete }: ResourceListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
        No se encontraron recursos con los filtros actuales.{" "}
        <Link href="/" className="font-medium text-indigo-600 underline">
          Genera tu primer recurso
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const badge = BADGE_MAP[item.resource_type];
        const dateText = new Date(item.created_at).toLocaleDateString("es-CO", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });

        return (
          <article
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`rounded-full px-2.5 py-0.5 font-medium ${badge.style}`}>
                  {badge.label}
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                  {formatGradeLabel(item.grade)}
                </span>
                <span className="text-slate-600">{item.area}</span>
                <span className="text-slate-400">· {dateText}</span>
              </div>
              <h2 className="truncate text-base font-semibold text-slate-900">{item.topic}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/recursos/${item.id}`}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Ver / Editar
              </Link>
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => onExport(item.id, "pdf")}
                className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                PDF
              </button>
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => onExport(item.id, "docx")}
                className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                DOCX
              </button>
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => onDelete(item.id, item.topic)}
                className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Eliminar
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
