import { SchemaType, type ResponseSchema } from "@google-cloud/vertexai";
import {
  formatSpanishDateRange,
  getMondayOfWeek,
  projectAcademicCalendar,
  type ProjectedCalendar,
  type ProjectedMonth,
  type ProjectedWeek,
} from "@/lib/academicCalendar";
import { AppError } from "@/lib/errors";
import {
  plannerOutputSchemas,
  scopeToPlannerResourceType,
  type PlannerCalendarMeta,
  type PlannerGenerateRequest,
  type PlannerGenerateResponse,
  type PlannerScope,
} from "@/schemas/plannerSchemas";
import { getVertex, MODEL_NAME } from "@/services/vertexAiService";

const PLANNER_SYSTEM_PROMPT = `Eres un asesor pedagógico y curricular experto en educación primaria colombiana (grados 1.° a 5.°).
Alineas todo planeador con los referentes oficiales del Ministerio de Educación Nacional (MEN): Ley 115 de 1994, Decreto 1075 de 2015, Estándares Básicos de Competencias (EBC por ciclo 1.°-3.° o 4.°-5.°), Derechos Básicos de Aprendizaje (DBA), Mallas de Aprendizaje, Decreto 1290 (SIEE: Superior, Alto, Básico, Bajo) y Decreto 1421 (DUA / PIAR).
Reglas:
- Responde siempre en español de Colombia, con lenguaje claro, práctico y aplicable al aula.
- Respeta estrictamente las semanas lectivas, fechas, periodos y recesos descontados indicados en el prompt.
- Prioriza materiales reciclables o de bajo costo accesibles en contextos escolares colombianos.
- No inventes códigos de DBA que no correspondan al área/grado: describe los aprendizajes con fidelidad pedagógica.
- Devuelve únicamente JSON válido que cumpla el esquema solicitado.`;

const str = { type: SchemaType.STRING } as const;
const num = { type: SchemaType.NUMBER } as const;
const strArray = { type: SchemaType.ARRAY, items: str } as const;
const numArray = { type: SchemaType.ARRAY, items: num } as const;

function obj(properties: Record<string, ResponseSchema>): ResponseSchema {
  return {
    type: SchemaType.OBJECT,
    properties,
    required: Object.keys(properties),
  } as ResponseSchema;
}

const actividadSchema = obj({
  titulo: str,
  descripcion: str,
  duracionMinutos: num,
  materiales: strArray,
});

const duaSchema = obj({
  representacion: strArray,
  accionExpresion: strArray,
  motivacionParticipacion: strArray,
  ajustesPIAR: strArray,
});

const planeacionBodySchema = obj({
  titulo: str,
  area: str,
  grado: num,
  tema: str,
  duracionMinutos: num,
  dba: strArray,
  estandarBasico: str,
  objetivoAprendizaje: str,
  competencias: strArray,
  fases: obj({
    exploracion: actividadSchema,
    estructuracion: actividadSchema,
    practica: actividadSchema,
    transferencia: actividadSchema,
    valoracion: actividadSchema,
  }),
  materialesBajoCosto: strArray,
  adaptacionesDUA: duaSchema,
  evidenciasAprendizaje: strArray,
});

const rubricaBodySchema = obj({
  titulo: str,
  grado: num,
  area: str,
  criterios: {
    type: SchemaType.ARRAY,
    items: obj({
      criterio: str,
      superior: str,
      alto: str,
      basico: str,
      bajo: str,
    }),
  },
});

const plannerResponseSchemas: Record<PlannerScope, ResponseSchema> = {
  diario: obj({
    titulo: str,
    grado: num,
    area: str,
    fecha: str,
    duracionMinutos: num,
    tema: str,
    matrizArticulacionMEN: obj({
      ebc: str,
      dba: str,
      evidenciaDba: str,
      mallaDidactica: str,
    }),
    planeacion: planeacionBodySchema,
    rubricaSIEE: rubricaBodySchema,
  }),
  semanal: obj({
    titulo: str,
    grado: num,
    area: str,
    numeroSemanaLectiva: num,
    periodo: num,
    rangoFechas: str,
    horasSemanales: num,
    unidad: str,
    metaSemanal: str,
    factoresEbc: strArray,
    dba: strArray,
    sesiones: {
      type: SchemaType.ARRAY,
      items: obj({
        diaNumero: num,
        diaNombre: str,
        focoMalla: str,
        tema: str,
        actividadCentral: str,
        evidenciaDiaria: str,
      }),
    },
    materialesBajoCosto: strArray,
    adaptacionesDUA: duaSchema,
    evaluacionFormativaSemanal: str,
  }),
  mensual: obj({
    titulo: str,
    grado: num,
    area: str,
    mesClave: str,
    mesNombre: str,
    semanasLectivasMes: num,
    horasMes: num,
    recesosDescontados: strArray,
    propositoMensual: str,
    factoresEbc: strArray,
    dba: strArray,
    semanas: {
      type: SchemaType.ARRAY,
      items: obj({
        numeroSemanaLectiva: num,
        periodo: num,
        rangoFechas: str,
        unidadTema: str,
        enfasisMalla: str,
        actividadesClave: strArray,
        evidenciaSemanal: str,
      }),
    },
    materialesBajoCosto: strArray,
    adaptacionesDUA: duaSchema,
    productoMensual: str,
  }),
  anual: obj({
    titulo: str,
    grado: num,
    area: str,
    anioLectivo: num,
    intensidadHorariaSemanal: num,
    totalSemanasLectivas: num,
    totalHorasAnuales: num,
    marcoNormativo: strArray,
    enfoqueAnual: str,
    ebcCiclo: {
      type: SchemaType.ARRAY,
      items: obj({
        factor: str,
        enunciadoCiclo: str,
      }),
    },
    dbaAnuales: {
      type: SchemaType.ARRAY,
      items: obj({
        codigo: str,
        enunciado: str,
        periodos: numArray,
      }),
    },
    periodos: {
      type: SchemaType.ARRAY,
      items: obj({
        numero: num,
        semanasLectivas: num,
        rangoFechas: str,
        recesosDescontados: strArray,
        ejeIntegrador: str,
        preguntaOrientadora: str,
        factoresEbc: strArray,
        dbaCodigos: strArray,
        enfasisMalla: str,
        unidadesClave: strArray,
        productoPeriodo: str,
        criterioEvaluacionSIEE: str,
      }),
    },
    estrategiaDUAAnual: str,
    materialesBajoCostoAnuales: strArray,
  }),
};

interface ResolvedScopeContext {
  calendario: PlannerCalendarMeta;
  matchedWeek: ProjectedWeek | undefined;
  matchedMonth: ProjectedMonth | undefined;
}

function buildRecessSummary(projection: ProjectedCalendar): string[] {
  return projection.summary.activeRecesses.map(
    (recess) =>
      `${recess.label} (${recess.weeks} sem.: ${formatSpanishDateRange(recess.startDate, recess.endDate)})`,
  );
}

function resolveScopeContext(
  input: PlannerGenerateRequest,
  projection: ProjectedCalendar,
): ResolvedScopeContext {
  const recessSummary = buildRecessSummary(projection);
  const baseMeta = {
    academicYear: projection.config.academicYear,
    weeklyHours: projection.config.weeklyHours,
    totalInstructionalWeeks: projection.summary.totalInstructionalWeeks,
    totalRecessWeeks: projection.summary.totalRecessWeeks,
  };

  if (input.scope === "diario") {
    const monday = getMondayOfWeek(input.selectedDate);
    const matchedWeek =
      projection.weeks.find((w) => w.startDate === monday) ??
      projection.weeks.find((w) => w.kind === "instructional");
    const periodNumber = matchedWeek?.periodNumber ?? 1;
    const weekNumber = matchedWeek?.instructionalWeekNumber ?? null;
    const scopeLabel = weekNumber
      ? `Sesión del ${input.selectedDate} · Semana lectiva ${weekNumber} (Periodo ${periodNumber})`
      : `Sesión del ${input.selectedDate} (Periodo ${periodNumber})`;

    return {
      matchedWeek,
      matchedMonth: undefined,
      calendario: {
        ...baseMeta,
        dateRangeLabel: input.selectedDate,
        recessSummary,
        scopeLabel,
      },
    };
  }

  if (input.scope === "semanal") {
    const matchedWeek =
      projection.weeks.find(
        (w) =>
          w.kind === "instructional" &&
          w.instructionalWeekNumber === input.selectedWeekNumber,
      ) ?? projection.weeks.find((w) => w.kind === "instructional");

    const weekNum = matchedWeek?.instructionalWeekNumber ?? input.selectedWeekNumber;
    const periodNum = matchedWeek?.periodNumber ?? 1;
    const dateRange = matchedWeek?.dateRangeLabel ?? "";

    return {
      matchedWeek,
      matchedMonth: undefined,
      calendario: {
        ...baseMeta,
        dateRangeLabel: dateRange,
        recessSummary,
        scopeLabel: `Semana lectiva ${weekNum} · Periodo ${periodNum} (${dateRange})`,
      },
    };
  }

  if (input.scope === "mensual") {
    const matchedMonth =
      projection.months.find(
        (m) => m.key === input.selectedMonth && m.instructionalWeeks > 0,
      ) ??
      projection.months.find((m) => m.instructionalWeeks > 0) ??
      projection.months[0];

    const firstDate = matchedMonth?.weeks[0]?.startDate ?? projection.summary.startDate;
    const lastDate =
      matchedMonth?.weeks[matchedMonth.weeks.length - 1]?.endDate ??
      projection.summary.endDate;

    return {
      matchedWeek: undefined,
      matchedMonth,
      calendario: {
        ...baseMeta,
        dateRangeLabel: formatSpanishDateRange(firstDate, lastDate),
        recessSummary,
        scopeLabel: `${matchedMonth?.monthName ?? input.selectedMonth} ${matchedMonth?.year ?? projection.config.academicYear} · ${matchedMonth?.instructionalWeeks ?? 0} semanas lectivas (${matchedMonth?.totalHours ?? 0} h)`,
      },
    };
  }

  return {
    matchedWeek: undefined,
    matchedMonth: undefined,
    calendario: {
      ...baseMeta,
      dateRangeLabel: formatSpanishDateRange(
        projection.summary.startDate,
        projection.summary.endDate,
      ),
      recessSummary,
      scopeLabel: `Año lectivo ${projection.config.academicYear} · ${projection.summary.totalInstructionalWeeks} semanas en ${projection.periods.length} periodos`,
    },
  };
}

function buildPlannerPrompt(
  input: PlannerGenerateRequest,
  projection: ProjectedCalendar,
  ctx: ResolvedScopeContext,
): string {
  const cicloEbc = input.grado <= 3 ? "Ciclo 1.° a 3.°" : "Ciclo 4.° a 5.°";
  const common = [
    `Grado: ${input.grado}.° de primaria (${cicloEbc}).`,
    `Área: ${input.area}.`,
    `Año lectivo: ${projection.config.academicYear}.`,
    `Intensidad horaria semanal: ${projection.config.weeklyHours} horas.`,
    `Recesos descontados del calendario escolar: ${ctx.calendario.recessSummary.join("; ") || "ninguno"}.`,
    input.temaEnfoque
      ? `Tema o enfoque curricular solicitado por el docente: ${input.temaEnfoque}.`
      : "Selecciona un tema o progresión curricular clave acorde al grado y área según los DBA y Mallas de Aprendizaje.",
    input.materialReciclable
      ? "Prioriza materiales reciclables o de bajo costo."
      : "Puedes incluir materiales convencionales de aula.",
    input.incluirAdaptacionDUA
      ? "Incluye adaptaciones DUA detalladas y ajustes razonables PIAR."
      : "Incluye adaptaciones DUA básicas.",
    input.contextoAdicional
      ? `Contexto adicional del docente: ${input.contextoAdicional}`
      : "",
  ].filter(Boolean);

  if (input.scope === "diario") {
    return [
      "Genera un PLANEADOR DIARIO completo (matriz de articulación MEN + planeación de 5 fases + rúbrica SIEE).",
      ...common,
      `Fecha de la sesión: ${input.selectedDate}.`,
      `Duración de la sesión: ${input.duracionMinutos} minutos.`,
      `Ubicación en calendario: ${ctx.calendario.scopeLabel}.`,
      "En planeacion.fases, la suma de duracionMinutos de las 5 fases debe aproximarse a la duración total.",
    ].join("\n");
  }

  if (input.scope === "semanal") {
    const weekNum = ctx.matchedWeek?.instructionalWeekNumber ?? input.selectedWeekNumber;
    const periodNum = ctx.matchedWeek?.periodNumber ?? 1;
    const range = ctx.matchedWeek?.dateRangeLabel ?? "";
    return [
      "Genera un PLANEADOR SEMANAL con exactamente 5 sesiones (Lunes a Viernes).",
      ...common,
      `Semana lectiva: ${weekNum} (Periodo ${periodNum}).`,
      `Rango de fechas: ${range}.`,
      `Horas semanales: ${projection.config.weeklyHours}.`,
    ].join("\n");
  }

  if (input.scope === "mensual") {
    const month = ctx.matchedMonth;
    const instructionalWeeks =
      month?.weeks.filter(
        (w) => w.kind === "instructional" && w.instructionalWeekNumber !== null,
      ) ?? [];
    const weeksList = instructionalWeeks
      .map(
        (w) =>
          `- Semana lectiva ${w.instructionalWeekNumber} (Periodo ${w.periodNumber}): ${w.dateRangeLabel}`,
      )
      .join("\n");

    return [
      "Genera un PLANEADOR MENSUAL articulado exactamente a las semanas lectivas reales de ese mes.",
      ...common,
      `Mes: ${month?.monthName ?? input.selectedMonth} ${month?.year ?? projection.config.academicYear} (clave ${month?.key ?? input.selectedMonth}).`,
      `Semanas lectivas reales en el mes: ${month?.instructionalWeeks ?? instructionalWeeks.length}.`,
      `Horas en el mes: ${month?.totalHours ?? 0}.`,
      `Recesos descontados en este mes: ${month?.recessLabels.join(", ") || "ninguno"}.`,
      "Genera una entrada en 'semanas' por cada una de estas semanas lectivas:",
      weeksList,
    ].join("\n");
  }

  const periodsDetail = projection.periods
    .map(
      (p) =>
        `- Periodo ${p.periodNumber}: ${p.instructionalWeeks} semanas lectivas (${p.dateRangeLabel}), recesos descontados: ${p.recessLabels.join(", ") || "ninguno"}.`,
    )
    .join("\n");

  return [
    "Genera un PLANEADOR ANUAL completo organizado en los 4 periodos académicos.",
    ...common,
    `Total de semanas lectivas: ${projection.summary.totalInstructionalWeeks}.`,
    `Total de horas anuales: ${projection.summary.totalHours}.`,
    "Incluye entre 4 y 8 DBA del grado/área mapeados a los periodos [1..4] y exactamente los 4 periodos:",
    periodsDetail,
  ].join("\n");
}

function normalizePlannerResult(
  input: PlannerGenerateRequest,
  projection: ProjectedCalendar,
  ctx: ResolvedScopeContext,
  raw: Record<string, unknown>,
): { tipoRecurso: PlannerGenerateResponse["tipoRecurso"]; contenido: unknown; topic: string } {
  const tipoRecurso = scopeToPlannerResourceType(input.scope);

  if (input.scope === "diario") {
    const periodo = ctx.matchedWeek?.periodNumber ?? 1;
    const semanaLectiva = ctx.matchedWeek?.instructionalWeekNumber ?? null;
    const normalized = {
      ...raw,
      grado: input.grado,
      area: input.area,
      fecha: input.selectedDate,
      semanaLectiva,
      periodo,
      duracionMinutos: input.duracionMinutos,
      calendario: ctx.calendario,
    };
    const tema = typeof raw.tema === "string" && raw.tema.trim().length >= 3
      ? raw.tema.trim()
      : input.temaEnfoque?.trim() || `${input.area} ${input.grado}.° (${input.selectedDate})`;
    return {
      tipoRecurso,
      contenido: normalized,
      topic: `Diario · ${tema}`.slice(0, 200),
    };
  }

  if (input.scope === "semanal") {
    const weekNum = ctx.matchedWeek?.instructionalWeekNumber ?? input.selectedWeekNumber;
    const periodNum = ctx.matchedWeek?.periodNumber ?? 1;
    const rangoFechas = ctx.matchedWeek?.dateRangeLabel ?? ctx.calendario.dateRangeLabel;
    const normalized = {
      ...raw,
      grado: input.grado,
      area: input.area,
      numeroSemanaLectiva: weekNum,
      periodo: periodNum,
      rangoFechas,
      horasSemanales: projection.config.weeklyHours,
      calendario: ctx.calendario,
    };
    const unidad = typeof raw.unidad === "string" && raw.unidad.trim().length >= 3
      ? raw.unidad.trim()
      : input.temaEnfoque?.trim() || `${input.area} ${input.grado}.°`;
    return {
      tipoRecurso,
      contenido: normalized,
      topic: `Sem. ${weekNum} · ${unidad}`.slice(0, 200),
    };
  }

  if (input.scope === "mensual") {
    const month = ctx.matchedMonth;
    const normalized = {
      ...raw,
      grado: input.grado,
      area: input.area,
      mesClave: month?.key ?? input.selectedMonth,
      mesNombre: month
        ? `${month.monthName} ${month.year}`
        : input.selectedMonth,
      semanasLectivasMes: month?.instructionalWeeks ?? 0,
      horasMes: month?.totalHours ?? 0,
      recesosDescontados: month?.recessLabels ?? [],
      calendario: ctx.calendario,
    };
    const monthLabel = month?.monthName ?? input.selectedMonth;
    const focus = input.temaEnfoque?.trim() || `${input.area} ${input.grado}.°`;
    return {
      tipoRecurso,
      contenido: normalized,
      topic: `Mensual ${monthLabel} · ${focus}`.slice(0, 200),
    };
  }

  const normalized = {
    ...raw,
    grado: input.grado,
    area: input.area,
    anioLectivo: projection.config.academicYear,
    intensidadHorariaSemanal: projection.config.weeklyHours,
    totalSemanasLectivas: projection.summary.totalInstructionalWeeks,
    totalHorasAnuales: projection.summary.totalHours,
    calendario: ctx.calendario,
  };
  const focus = input.temaEnfoque?.trim()
    ? ` · ${input.temaEnfoque.trim()}`
    : "";
  return {
    tipoRecurso,
    contenido: normalized,
    topic: `Anual ${projection.config.academicYear} · ${input.area} ${input.grado}.°${focus}`.slice(0, 200),
  };
}

/** Genera un planeador curricular estructurado con Vertex AI y calendario determinista. */
export async function generateCurricularPlanner(
  input: PlannerGenerateRequest,
): Promise<PlannerGenerateResponse & { topic: string }> {
  const projection = projectAcademicCalendar(input.calendarConfig);
  const ctx = resolveScopeContext(input, projection);

  const model = getVertex().getGenerativeModel({
    model: MODEL_NAME,
    systemInstruction: { role: "system", parts: [{ text: PLANNER_SYSTEM_PROMPT }] },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: plannerResponseSchemas[input.scope],
      temperature: 0.6,
      maxOutputTokens: 8192,
    },
  });

  let text: string | undefined;
  try {
    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: buildPlannerPrompt(input, projection, ctx) }],
        },
      ],
    });
    text = result.response.candidates?.[0]?.content?.parts?.[0]?.text;
  } catch (error) {
    const detail = error instanceof Error ? error.message : "error desconocido";
    throw new AppError(
      `No fue posible contactar el servicio de IA: ${detail}`,
      502,
      "AI_UNAVAILABLE",
    );
  }

  if (!text) {
    throw new AppError("El modelo no devolvió contenido.", 502, "AI_EMPTY_RESPONSE");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AppError("La respuesta de la IA no es JSON válido.", 502, "AI_INVALID_JSON");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new AppError("La respuesta de la IA no tiene el formato esperado.", 502, "AI_SCHEMA_MISMATCH");
  }

  const { tipoRecurso, contenido, topic } = normalizePlannerResult(
    input,
    projection,
    ctx,
    parsed as Record<string, unknown>,
  );

  const validation = plannerOutputSchemas[tipoRecurso].safeParse(contenido);
  if (!validation.success) {
    throw new AppError(
      "La respuesta de la IA no cumple el esquema de planeador esperado. Intenta de nuevo.",
      502,
      "AI_SCHEMA_MISMATCH",
    );
  }

  return {
    tipoRecurso,
    contenido: validation.data,
    topic,
  } as PlannerGenerateResponse & { topic: string };
}
