import { z } from "zod";

export const TIPOS_RECURSO = ["planeacion", "taller", "rubrica", "dua"] as const;
export const AREAS = [
  "MatemÃ¡ticas",
  "Lenguaje",
  "Ciencias Naturales",
  "Ciencias Sociales",
  "InglÃ©s",
  "EducaciÃ³n ArtÃ­stica",
  "EducaciÃ³n FÃ­sica",
  "Ã‰tica y Valores",
] as const;

/** Payload de entrada del endpoint de generaciÃ³n. */
export const generateRequestSchema = z.object({
  tipoRecurso: z.enum(TIPOS_RECURSO).default("planeacion"),
  grado: z.coerce.number().int().min(1, "El grado mÃ­nimo es 1").max(5, "El grado mÃ¡ximo es 5"),
  area: z.enum(AREAS),
  tema: z.string().trim().min(3, "Indica un tema de al menos 3 caracteres").max(200),
  duracionMinutos: z.coerce.number().int().min(15).max(240).default(60),
  contextoAdicional: z.string().trim().max(1000).optional(),
  materialReciclable: z.boolean().default(true),
  incluirAdaptacionDUA: z.boolean().default(true),
});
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
  dua: duaSchema,
} as const;

export type TipoRecurso = (typeof TIPOS_RECURSO)[number];

export type GenerateResponse =
  | { tipoRecurso: "planeacion"; contenido: Planeacion }
  | { tipoRecurso: "taller"; contenido: Taller }
  | { tipoRecurso: "rubrica"; contenido: Rubrica }
  | { tipoRecurso: "dua"; contenido: Dua };
