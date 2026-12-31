import { z } from "zod";
import { MAX_GRADE, MIN_GRADE } from "@/lib/grades";
import {
  ALL_AREAS,
  gradeSchema,
  matchesGrade,
  AREAS,
  adaptacionDuaSchema,
  planeacionSchema,
  rubricaSchema,
  seguimientoSchema,
} from "@/schemas/pedagogicalSchemas";

export const PLANNER_SCOPES = ["diario", "semanal", "mensual", "anual"] as const;
export type PlannerScope = (typeof PLANNER_SCOPES)[number];

export const PLANNER_RESOURCE_TYPES = [
  "planeador_diario",
  "planeador_semanal",
  "planeador_mensual",
  "planeador_anual",
] as const;
export type PlannerResourceType = (typeof PLANNER_RESOURCE_TYPES)[number];

const SCOPE_TO_TYPE: Record<PlannerScope, PlannerResourceType> = {
  diario: "planeador_diario",
  semanal: "planeador_semanal",
  mensual: "planeador_mensual",
  anual: "planeador_anual",
};

const TYPE_TO_SCOPE: Record<PlannerResourceType, PlannerScope> = {
  planeador_diario: "diario",
  planeador_semanal: "semanal",
  planeador_mensual: "mensual",
  planeador_anual: "anual",
};

export function scopeToPlannerResourceType(scope: PlannerScope): PlannerResourceType {
  return SCOPE_TO_TYPE[scope];
}

export function plannerResourceTypeToScope(type: PlannerResourceType): PlannerScope {
  return TYPE_TO_SCOPE[type];
}

export function isPlannerResourceType(value: string): value is PlannerResourceType {
  return (PLANNER_RESOURCE_TYPES as readonly string[]).includes(value);
}


export const recessKindSchema = z.enum([
  "semana_santa",
  "mitad_anio",
  "receso_octubre",
]);

export const recessBlockSchema = z.object({
  kind: recessKindSchema,
  label: z.string().trim().min(2).max(80),
  enabled: z.boolean(),
  startDate: z.iso.date("Indica una fecha válida (AAAA-MM-DD)."),
  weeks: z.coerce.number().int().min(1).max(4),
  endDate: z.iso.date("Indica una fecha válida (AAAA-MM-DD)."),
}).refine((block) => block.startDate <= block.endDate, {
  path: ["endDate"], message: "El receso termina antes de su inicio.",
});

export const academicCalendarConfigSchema = z.object({
  academicYear: z.coerce.number().int().min(2024).max(2035),
  startDate: z.iso.date("Indica una fecha válida (AAAA-MM-DD)."),
  totalInstructionalWeeks: z.coerce.number().int().min(20).max(45).default(40),
  periodsCount: z.coerce.number().int().min(2).max(4).default(4),
  weeklyHours: z.coerce.number().int().min(1).max(10).default(5),
  recesses: z.object({
    semanaSanta: recessBlockSchema.safeExtend({
      weeks: z.coerce.number().int().min(1, "Semana Santa debe ser de 1 semana").max(1),
    }),
    mitadAnio: recessBlockSchema.safeExtend({
      weeks: z.coerce.number().int().min(2, "Mitad de año debe ser de 2 o 3 semanas").max(3),
    }),
    octubre: recessBlockSchema.safeExtend({
      weeks: z.coerce.number().int().min(1, "Receso de octubre debe ser de 1 semana").max(1),
    }),
  }),
});

export const plannerFormStateSchema = z.object({
  grado: gradeSchema,
  area: z.enum(ALL_AREAS),
  scope: z.enum(PLANNER_SCOPES),
  selectedMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  selectedWeekNumber: z.coerce.number().int().min(1).max(45),
  selectedDate: z.iso.date("Indica una fecha válida (AAAA-MM-DD)."),
  duracionMinutos: z.coerce.number().int().min(15).max(240).default(60),
  calendarConfig: academicCalendarConfigSchema,
  materialReciclable: z.boolean().default(true),
  incluirAdaptacionDUA: z.boolean().default(true),
  contextoAdicional: z.string().trim().max(1000).optional(),
}).refine(matchesGrade, {
  path: ["area"], message: "El área no corresponde al nivel educativo.",
});
export type PlannerFormState = z.infer<typeof plannerFormStateSchema>;

export const plannerGenerateRequestSchema = plannerFormStateSchema.safeExtend({
  temaEnfoque: z.string().trim().max(200).optional(),
});
export type PlannerGenerateRequest = z.infer<typeof plannerGenerateRequestSchema>;

export const plannerCalendarMetaSchema = z.object({
  academicYear: z.number().int(),
  weeklyHours: z.number().int(),
  totalInstructionalWeeks: z.number().int(),
  totalRecessWeeks: z.number().int(),
  dateRangeLabel: z.string(),
  recessSummary: z.array(z.string()),
  scopeLabel: z.string(),
});
export type PlannerCalendarMeta = z.infer<typeof plannerCalendarMetaSchema>;

export const planeadorDiarioSchema = z.object({
  titulo: z.string(),
  grado: z.number().int().min(MIN_GRADE).max(MAX_GRADE),
  area: z.string(),
  fecha: z.string(),
  semanaLectiva: z.number().int().min(1).max(45).nullable(),
  periodo: z.number().int().min(1).max(4),
  duracionMinutos: z.number().int().min(15).max(240),
  tema: z.string(),
  matrizArticulacionMEN: z.object({
    ebc: z.string(),
    dba: z.string(),
    evidenciaDba: z.string(),
    mallaDidactica: z.string(),
  }),
  planeacion: planeacionSchema,
  rubricaSIEE: rubricaSchema.optional(),
  seguimientoDesarrollo: seguimientoSchema.optional(),
  calendario: plannerCalendarMetaSchema,
});
export type PlaneadorDiario = z.infer<typeof planeadorDiarioSchema>;

export const planeadorSemanalSchema = z.object({
  titulo: z.string(),
  grado: z.number().int().min(MIN_GRADE).max(MAX_GRADE),
  area: z.string(),
  numeroSemanaLectiva: z.number().int().min(1).max(45),
  periodo: z.number().int().min(1).max(4),
  rangoFechas: z.string(),
  horasSemanales: z.number().int().min(1).max(10),
  unidad: z.string(),
  metaSemanal: z.string(),
  factoresEbc: z.array(z.string()),
  dba: z.array(z.string()),
  sesiones: z
    .array(
      z.object({
        diaNumero: z.number().int().min(1).max(5),
        diaNombre: z.string(),
        focoMalla: z.string(),
        tema: z.string(),
        actividadCentral: z.string(),
        evidenciaDiaria: z.string(),
      }),
    )
    .min(1)
    .max(5),
  materialesBajoCosto: z.array(z.string()),
  adaptacionesDUA: adaptacionDuaSchema,
  evaluacionFormativaSemanal: z.string(),
  calendario: plannerCalendarMetaSchema,
});
export type PlaneadorSemanal = z.infer<typeof planeadorSemanalSchema>;

export const planeadorMensualSchema = z.object({
  titulo: z.string(),
  grado: z.number().int().min(MIN_GRADE).max(MAX_GRADE),
  area: z.string(),
  mesClave: z.string(),
  mesNombre: z.string(),
  semanasLectivasMes: z.number().int().min(0).max(6),
  horasMes: z.number().int().min(0).max(60),
  recesosDescontados: z.array(z.string()),
  propositoMensual: z.string(),
  factoresEbc: z.array(z.string()),
  dba: z.array(z.string()),
  semanas: z
    .array(
      z.object({
        numeroSemanaLectiva: z.number().int().min(1).max(45),
        periodo: z.number().int().min(1).max(4),
        rangoFechas: z.string(),
        unidadTema: z.string(),
        enfasisMalla: z.string(),
        actividadesClave: z.array(z.string()),
        evidenciaSemanal: z.string(),
      }),
    )
    .min(1),
  materialesBajoCosto: z.array(z.string()),
  adaptacionesDUA: adaptacionDuaSchema,
  productoMensual: z.string(),
  calendario: plannerCalendarMetaSchema,
});
export type PlaneadorMensual = z.infer<typeof planeadorMensualSchema>;

export const planeadorAnualSchema = z.object({
  titulo: z.string(),
  grado: z.number().int().min(MIN_GRADE).max(MAX_GRADE),
  area: z.string(),
  anioLectivo: z.number().int().min(2024).max(2035),
  intensidadHorariaSemanal: z.number().int().min(1).max(10),
  totalSemanasLectivas: z.number().int().min(20).max(45),
  totalHorasAnuales: z.number().int().min(20).max(450),
  marcoNormativo: z.array(z.string()),
  enfoqueAnual: z.string(),
  ebcCiclo: z.array(
    z.object({
      factor: z.string(),
      enunciadoCiclo: z.string(),
    }),
  ),
  dbaAnuales: z.array(
    z.object({
      codigo: z.string(),
      enunciado: z.string(),
      periodos: z.array(z.number().int().min(1).max(4)),
    }),
  ),
  periodos: z
    .array(
      z.object({
        numero: z.number().int().min(1).max(4),
        semanasLectivas: z.number().int().min(1).max(25),
        rangoFechas: z.string(),
        recesosDescontados: z.array(z.string()),
        ejeIntegrador: z.string(),
        preguntaOrientadora: z.string(),
        factoresEbc: z.array(z.string()),
        dbaCodigos: z.array(z.string()),
        enfasisMalla: z.string(),
        unidadesClave: z.array(z.string()),
        productoPeriodo: z.string(),
        criterioEvaluacionSIEE: z.string(),
      }),
    )
    .min(1)
    .max(4),
  estrategiaDUAAnual: z.string(),
  materialesBajoCostoAnuales: z.array(z.string()),
  calendario: plannerCalendarMetaSchema,
});
export type PlaneadorAnual = z.infer<typeof planeadorAnualSchema>;

export const plannerOutputSchemas = {
  planeador_diario: planeadorDiarioSchema,
  planeador_semanal: planeadorSemanalSchema,
  planeador_mensual: planeadorMensualSchema,
  planeador_anual: planeadorAnualSchema,
} as const;

export type PlannerGenerateResponse =
  | { tipoRecurso: "planeador_diario"; contenido: PlaneadorDiario }
  | { tipoRecurso: "planeador_semanal"; contenido: PlaneadorSemanal }
  | { tipoRecurso: "planeador_mensual"; contenido: PlaneadorMensual }
  | { tipoRecurso: "planeador_anual"; contenido: PlaneadorAnual };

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
