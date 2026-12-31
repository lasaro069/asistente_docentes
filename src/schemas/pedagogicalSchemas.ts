import { z } from "zod";
import { MAX_GRADE, MIN_GRADE, PRESCHOOL_AREAS, isPreschoolGrade } from "@/lib/grades";

export { PRESCHOOL_AREAS };

export const TIPOS_RECURSO = [
  "planeacion",
  "taller",
  "rubrica",
  "seguimiento",
  "dua",
] as const;

export const AREAS = [
  "Matemáticas",
  "Lenguaje",
  "Ciencias Naturales",
  "Ciencias Sociales",
  "Inglés",
  "Educación Artística",
  "Educación Física",
  "Ética y Valores",
] as const;

export const ALL_AREAS = [...AREAS, ...PRESCHOOL_AREAS] as const;

export const gradeSchema = z.union([
  z.number(),
  z.string().trim().regex(/^-?\d+$/).transform(Number),
]).pipe(z.number().int().min(MIN_GRADE).max(MAX_GRADE));

export function areasForGrade(grado: number): readonly string[] {
  return isPreschoolGrade(grado) ? PRESCHOOL_AREAS : AREAS;
}

export function assessmentForGrade(grado: number) {
  return isPreschoolGrade(grado) ? "seguimiento" : "rubrica";
}

export function matchesGrade(input: { grado: number; area: string }) {
  return areasForGrade(input.grado).includes(input.area);
}

/** Payload de entrada del endpoint de generación. */
export const generateRequestSchema = z.object({
  tipoRecurso: z.enum(TIPOS_RECURSO).default("planeacion"),
  grado: gradeSchema,
  area: z.enum(ALL_AREAS),
  tema: z.string().trim().min(3, "Indica un tema de al menos 3 caracteres").max(200),
  duracionMinutos: z.coerce.number().int().min(15).max(240).default(60),
  contextoAdicional: z.string().trim().max(1000).optional(),
  materialReciclable: z.boolean().default(true),
  incluirAdaptacionDUA: z.boolean().default(true),
}).refine(matchesGrade, {
  path: ["area"], message: "El área no corresponde al nivel educativo.",
}).refine(({ grado, tipoRecurso }) =>
  !["rubrica", "seguimiento"].includes(tipoRecurso) || tipoRecurso === assessmentForGrade(grado),
  { path: ["tipoRecurso"], message: "La evaluación no corresponde al nivel educativo." },
);
export type GenerateRequest = z.infer<typeof generateRequestSchema>;

const actividadSchema = z.object({
  titulo: z.string(),
  descripcion: z.string(),
  duracionMinutos: z.number(),
  materiales: z.array(z.string()),
});

export const adaptacionDuaSchema = z.object({
  representacion: z.array(z.string()),
  accionExpresion: z.array(z.string()),
  motivacionParticipacion: z.array(z.string()),
  ajustesPIAR: z.array(z.string()),
});

export const planeacionSchema = z.object({
  titulo: z.string(),
  area: z.string(),
  grado: z.number(),
  tema: z.string(),
  duracionMinutos: z.number(),
  dba: z.array(z.string()),
  estandarBasico: z.string(),
  objetivoAprendizaje: z.string(),
  competencias: z.array(z.string()),
  fases: z.object({
    exploracion: actividadSchema,
    estructuracion: actividadSchema,
    practica: actividadSchema,
    transferencia: actividadSchema,
    valoracion: actividadSchema,
  }),
  materialesBajoCosto: z.array(z.string()),
  adaptacionesDUA: adaptacionDuaSchema,
  evidenciasAprendizaje: z.array(z.string()),
});
export type Planeacion = z.infer<typeof planeacionSchema>;

export const tallerSchema = z.object({
  titulo: z.string(),
  grado: z.number(),
  area: z.string(),
  instrucciones: z.string(),
  secciones: z.array(
    z.object({
      titulo: z.string(),
      actividades: z.array(z.object({ enunciado: z.string(), tipo: z.string() })),
    }),
  ),
  materialesBajoCosto: z.array(z.string()),
  adaptacionesDUA: adaptacionDuaSchema,
});
export type Taller = z.infer<typeof tallerSchema>;

export const rubricaSchema = z.object({
  titulo: z.string(),
  grado: z.number(),
  area: z.string(),
  criterios: z.array(
    z.object({
      criterio: z.string(),
      superior: z.string(),
      alto: z.string(),
      basico: z.string(),
      bajo: z.string(),
    }),
  ),
});
export type Rubrica = z.infer<typeof rubricaSchema>;

export const seguimientoSchema = z.object({
  titulo: z.string(),
  grado: z.number().int().min(MIN_GRADE).max(MAX_GRADE),
  area: z.string(),
  propositoEducacionInicial: z.string(),
  actividadRectora: z.string(),
  indicadoresDesarrollo: z.array(
    z.object({
      dimension: z.string(),
      aspectoObservar: z.string(),
      enProceso: z.string(),
      consolidado: z.string(),
      evidenciaObservacion: z.string(),
    }),
  ),
  guiaRegistroAnecdotico: z.array(z.string()),
  recomendacionesFamilias: z.array(z.string()),
});
export type Seguimiento = z.infer<typeof seguimientoSchema>;

export const duaSchema = z.object({
  titulo: z.string(),
  grado: z.number(),
  area: z.string(),
  adaptaciones: adaptacionDuaSchema,
  actividadesBajoCosto: z.array(actividadSchema),
});
export type Dua = z.infer<typeof duaSchema>;

export const outputSchemas = {
  planeacion: planeacionSchema,
  taller: tallerSchema,
  rubrica: rubricaSchema,
  seguimiento: seguimientoSchema,
  dua: duaSchema,
} as const;

export type TipoRecurso = (typeof TIPOS_RECURSO)[number];

export type GenerateResponse =
  | { tipoRecurso: "planeacion"; contenido: Planeacion }
  | { tipoRecurso: "taller"; contenido: Taller }
  | { tipoRecurso: "rubrica"; contenido: Rubrica }
  | { tipoRecurso: "seguimiento"; contenido: Seguimiento }
  | { tipoRecurso: "dua"; contenido: Dua };

export const uuidParamSchema = z.string().uuid("Identificador inválido");

export const exportFormatSchema = z.enum(["pdf", "docx"]);
export type ExportFormat = z.infer<typeof exportFormatSchema>;

export const resourceListQuerySchema = z.object({
  tipoRecurso: z.enum(TIPOS_RECURSO).optional(),
  grado: gradeSchema.optional(),
  area: z.enum(ALL_AREAS).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});
export type ResourceListQuery = z.infer<typeof resourceListQuerySchema>;

export const updateResourceSchema = z
  .object({
    updated_at: z.iso.datetime({ offset: true }),
    topic: z.string().trim().min(3, "El tema debe tener al menos 3 caracteres").max(200).optional(),
    content: z.unknown().optional(),
  })
  .refine(
    (v) => v.topic !== undefined || v.content !== undefined,
    "Debes enviar al menos un campo para actualizar.",
  );

export const directExportSchema = z.object({
  tipoRecurso: z.enum(TIPOS_RECURSO),
  contenido: z.unknown(),
  grado: gradeSchema,
  area: z.string().trim().min(1).max(100),
  tema: z.string().trim().min(1).max(200),
  format: exportFormatSchema,
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(150),
  institution: z.string().trim().max(150).nullable().optional(),
  default_grade: z.number().int().min(MIN_GRADE).max(MAX_GRADE).nullable().optional(),
});
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
