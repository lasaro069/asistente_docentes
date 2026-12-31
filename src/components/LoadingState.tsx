import { Loader2 } from "lucide-react";
import type { AnyResourceType } from "@/schemas/allResources";

const LOADING_LABELS: Record<AnyResourceType, string> = {
  planeacion: "Generando tu planeación…",
  taller: "Generando tu taller / experiencia…",
  rubrica: "Generando tu rúbrica de evaluación…",
  seguimiento: "Generando tu guía de seguimiento al desarrollo…",
  dua: "Generando tus adaptaciones DUA / PIAR…",
  planeador_diario: "Generando tu planeador diario…",
  planeador_semanal: "Generando tu planeador semanal…",
  planeador_mensual: "Generando tu planeador mensual…",
  planeador_anual: "Generando tu planeador anual…",
};

interface LoadingStateProps {
  tipoRecurso?: AnyResourceType;
  label?: string;
}

export function LoadingState({ tipoRecurso = "planeacion", label }: LoadingStateProps) {
  const message = label ?? LOADING_LABELS[tipoRecurso];

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-10 text-indigo-800"
    >
      <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
      <p className="font-medium">{message}</p>
      <p className="text-sm">Esto puede tardar unos segundos.</p>
    </div>
  );
}
