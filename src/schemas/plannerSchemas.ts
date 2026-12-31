import { z } from "zod";
import {
  AREAS,
  planeacionSchema,
  rubricaSchema,
} from "@/schemas/pedagogicalSchemas";

export const PLANNER_SCOPES = ["diario", "semanal", "mensual", "anual"] as const;
export type PlannerScope = (typeof PLANNER_SCOPES)[number];

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const recessKindSchema = z.enum([
  "semana_santa",
  "mitad_anio",
  "receso_octubre",
]);

export const recessBlockSchema = z.object({
  kind: recessKindSchema,
  label: z.string().trim().min(2).max(80),
  enabled: z.boolean(),
  startDate: z.string().regex(isoDateRegex, "Formato de fecha inválido (YYYY-MM-DD)"),
  weeks: z.coerce.number().int().min(1).max(4),
  endDate: z.string().regex(isoDateRegex, "Formato de fecha inválido (YYYY-MM-DD)"),
});

export const academicCalendarConfigSchema = z.object({
  academicYear: z.coerce.number().int().min(2024).max(2035),
  startDate: z.string().regex(isoDateRegex, "Formato de fecha inválido (YYYY-MM-DD)"),
  totalInstructionalWeeks: z.coerce.number().int().min(20).max(45).default(40),
  periodsCount: z.coerce.number().int().min(2).max(4).default(4),
  weeklyHours: z.coerce.number().int().min(1).max(10).default(5),
  recesses: z.object({
    semanaSanta: recessBlockSchema.extend({ weeks: z.literal(1) }),
    mitadAnio: recessBlockSchema.extend({
      weeks: z.union([z.literal(2), z.literal(3)]),
    }),
    octubre: recessBlockSchema.extend({ weeks: z.literal(1) }),
  }),
});

export const plannerFormStateSchema = z.object({
  grado: z.coerce.number().int().min(1).max(5),
  area: z.enum(AREAS),
  scope: z.enum(PLANNER_SCOPES),
  selectedMonth: z.string().regex(/^\d{4}-\d{2}$/),
  selectedWeekNumber: z.coerce.number().int().min(1).max(45),
  selectedDate: z.string().regex(isoDateRegex),
  duracionMinutos: z.coerce.number().int().min(15).max(240).default(60),
  calendarConfig: academicCalendarConfigSchema,
  materialReciclable: z.boolean().default(true),
  incluirAdaptacionDUA: z.boolean().default(true),
  contextoAdicional: z.string().trim().max(1000).optional(),
});
export type PlannerFormState = z.infer<typeof plannerFormStateSchema>;

export const curricularExampleSchema = z.object({
  metadata: z.object({
    grado: z.number().int().min(1).max(5),
    area: z.enum(AREAS),
    titulo: z.string().min(3),
    descripcion: z.string().min(10),
    intensidadHorariaSugerida: z.number().int().min(1).max(10),
    marcoNormativo: z.array(z.string()).min(1),
    notaUsoEjemplo: z.string().min(5),
  }),
  ebc: z
    .array(
      z.object({
        factor: z.string().min(2),
        enunciadoCiclo: z.string().min(5),
        subprocesosClave: z.array(z.string()).min(1),
        transversal: z.boolean().optional(),
      }),
    )
    .min(1),
  dba: z
    .array(
      z.object({
        codigo: z.string().min(3),
        enunciado: z.string().min(10),
        evidencias: z.array(z.string()).min(1),
      }),
    )
    .min(1),
  mallasAprendizaje: z
    .array(
      z.object({
        eje: z.string().min(3),
        microhabilidades: z.array(z.string()).min(1),
      }),
    )
    .min(1),
  periodos: z
    .array(
      z.object({
        numero: z.number().int().min(1).max(4),
        semanasLectivasInicio: z.number().int().min(1).max(40),
        semanasLectivasFin: z.number().int().min(1).max(40),
        ejeIntegrador: z.string().min(3),
        preguntaOrientadora: z.string().min(5),
        factoresEbc: z.array(z.string()).min(1),
        dbaCodigos: z.array(z.string()).min(1),
        enfasisMalla: z.string().min(5),
        productoPeriodo: z.string().min(5),
      }),
    )
    .length(4),
  unidadesMensuales: z
    .array(
      z.object({
        indice: z.number().int().min(1).max(10),
        periodo: z.number().int().min(1).max(4),
        semanasLectivas: z.tuple([z.number().int().min(1), z.number().int().max(40)]),
        titulo: z.string().min(3),
        dbaCodigos: z.array(z.string()).min(1),
        progresionCodigo: z.string().min(5),
        tipologiaTextual: z.string().min(3),
        materialBajoCosto: z.array(z.string()).min(1),
        evidenciaMensual: z.string().min(5),
      }),
    )
    .length(10),
  semanaModelo: z.object({
    numeroSemanaLectiva: z.number().int().min(1).max(40),
    periodo: z.number().int().min(1).max(4),
    mesReferencia: z.number().int().min(1).max(10),
    unidad: z.string().min(3),
    metaSemanal: z.string().min(10),
    factoresEbc: z.array(z.string()).min(1),
    dbaCodigos: z.array(z.string()).min(1),
    sesiones: z
      .array(
        z.object({
          diaNumero: z.number().int().min(1).max(5),
          diaNombre: z.string().min(3),
          focoMalla: z.string().min(3),
          tema: z.string().min(3),
          dbaCodigos: z.array(z.string()).min(1),
          evidenciaDiaria: z.string().min(5),
        }),
      )
      .length(5),
  }),
  sesionDiariaModelo: z.object({
    semanaLectiva: z.number().int().min(1).max(40),
    diaNumero: z.number().int().min(1).max(5),
    diaNombre: z.string().min(3),
    matrizArticulacionMEN: z.object({
      ebc: z.string().min(5),
      dba: z.string().min(5),
      evidenciaDba: z.string().min(5),
      mallaDidactica: z.string().min(5),
    }),
    planeacion: planeacionSchema,
    rubricaSIEE: rubricaSchema,
  }),
});

export type CurricularExample = z.infer<typeof curricularExampleSchema>;
