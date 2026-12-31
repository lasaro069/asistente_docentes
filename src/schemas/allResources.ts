import { z } from "zod";
import {
  ALL_AREAS,
  gradeSchema,
  outputSchemas,
  TIPOS_RECURSO,
  type GenerateResponse,
} from "@/schemas/pedagogicalSchemas";
import {
  PLANNER_RESOURCE_TYPES,
  plannerOutputSchemas,
  type PlannerGenerateResponse,
} from "@/schemas/plannerSchemas";

export const ALL_RESOURCE_TYPES = [
  ...TIPOS_RECURSO,
  ...PLANNER_RESOURCE_TYPES,
] as const;

export type AnyResourceType = (typeof ALL_RESOURCE_TYPES)[number];

export const allOutputSchemas = {
  ...outputSchemas,
  ...plannerOutputSchemas,
} as const;

export type AnyResource = GenerateResponse | PlannerGenerateResponse;

export const allResourceListQuerySchema = z.object({
  tipoRecurso: z.enum(ALL_RESOURCE_TYPES).optional(),
  grado: gradeSchema.optional(),
  area: z.enum(ALL_AREAS).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});
export type AllResourceListQuery = z.infer<typeof allResourceListQuerySchema>;

export const allDirectExportSchema = z.object({
  tipoRecurso: z.enum(ALL_RESOURCE_TYPES),
  contenido: z.unknown(),
  grado: gradeSchema,
  area: z.string().trim().min(1).max(100),
  tema: z.string().trim().min(1).max(200),
  format: z.enum(["pdf", "docx"]),
});
export type AllDirectExport = z.infer<typeof allDirectExportSchema>;

/** La ficha y sus secciones pedagógicas deben describir el mismo contexto. */
export function matchesResourceContext(
  content: AnyResource["contenido"],
  expected: { grado: number; area: string; duracionMinutos?: number },
): boolean {
  const parts = "planeacion" in content
    ? [content, content.planeacion, content.rubricaSIEE, content.seguimientoDesarrollo]
    : [content];
  return parts.every((part) => !part || (
    part.grado === expected.grado && part.area === expected.area &&
    (expected.duracionMinutos === undefined || !("duracionMinutos" in part) ||
      part.duracionMinutos === expected.duracionMinutos)
  ));
}
