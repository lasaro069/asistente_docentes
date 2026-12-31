import type { TipoRecurso } from "@/schemas/pedagogicalSchemas";

export interface ExportDocumentMetadata {
  teacherName?: string | null;
  institution?: string | null;
  generatedAt?: string | null;
  grade: number;
  area: string;
  topic: string;
}

export const RESOURCE_TYPE_LABELS: Record<TipoRecurso, string> = {
  planeacion: "Planeación de clase",
  taller: "Taller / Guía imprimible",
  rubrica: "Rúbrica de evaluación",
  dua: "Adaptaciones DUA / PIAR",
};

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

/** Construye un nombre de archivo seguro y descriptivo para descargas PDF/DOCX. */
export function buildExportFilename(
  tipoRecurso: TipoRecurso,
  grade: number,
  topic: string,
  format: "pdf" | "docx",
): string {
  const slug = slugify(topic) || "recurso";
  return `${tipoRecurso}-grado-${grade}-${slug}.${format}`;
}

export function formatExportDate(isoDate?: string | null): string {
  const date = isoDate ? new Date(isoDate) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toLocaleDateString("es-CO");
  return date.toLocaleDateString("es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
