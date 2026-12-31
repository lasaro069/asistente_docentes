import {
  VertexAI,
  SchemaType,
  type ResponseSchema,
} from "@google-cloud/vertexai";
import { AppError } from "@/lib/errors";
import { formatGradeLabel, isPreschoolGrade } from "@/lib/grades";
import {
  outputSchemas,
  type GenerateRequest,
  type GenerateResponse,
  type TipoRecurso,
} from "@/schemas/pedagogicalSchemas";

export const MODEL_NAME = process.env.VERTEX_AI_MODEL ?? "gemini-3.8-flash";

const SYSTEM_PROMPT = `Eres un asistente pedagógico experto en educación primaria colombiana (grados 1.° a 5.°).
Alineas todo el contenido con los Derechos Básicos de Aprendizaje (DBA) del Ministerio de Educación Nacional y los Estándares Básicos de Competencias.
Reglas:
- Responde siempre en español de Colombia, con lenguaje claro y apropiado para la edad.
- Las planeaciones siguen cinco fases: Exploración, Estructuración, Práctica, Transferencia y Valoración.
- Las rúbricas usan los desempeños Superior, Alto, Básico y Bajo (Decreto 1290 / SIEE).
- Propone adaptaciones basadas en Diseño Universal para el Aprendizaje (DUA) y ajustes razonables para PIAR.
- Prioriza materiales reciclables o de bajo costo accesibles en el aula.
- No inventes códigos de DBA: describe el DBA con su enunciado cuando lo conozcas.
- Devuelve únicamente JSON válido que cumpla el esquema solicitado.`;

const PRESCHOOL_SYSTEM_PROMPT = `Eres un asistente pedagógico experto en Educación Inicial y Preescolar en Colombia (Prejardín, Jardín y Transición).
Alineas todo el contenido con el Decreto 2247 de 1997, Ley 1804 de 2016 (De Cero a Siempre), Decreto 1411 de 2022, las Bases Curriculares para la Educación Inicial y Preescolar, la Serie de Orientaciones Pedagógicas (Documentos 20 al 25: juego, arte, literatura y exploración del medio) y los DBA de Transición.
Reglas:
- Responde siempre en español de Colombia, con lenguaje cálido, lúdico, sensorial y apropiado para primera infancia.
- En Educación Inicial NO se trabaja por asignaturas ni se usan calificaciones numéricas ni escala del Decreto 1290 (Superior/Alto/Básico/Bajo).
- La valoración es cualitativa y descriptiva del desarrollo integral (Documento 25 MEN), centrada en observar procesos, interacciones y avances.
- Propone experiencias pedagógicas basadas en las 4 actividades rectoras (juego, arte, literatura, exploración del medio) con materiales reciclables, naturales o de bajo costo seguros para niños pequeños.
- Incluye adaptaciones DUA y ajustes razonables PIAR (Decreto 1421 de 2017).
- Devuelve únicamente JSON válido que cumpla el esquema solicitado.`;

const str = { type: SchemaType.STRING } as const;
const num = { type: SchemaType.NUMBER } as const;
const strArray = { type: SchemaType.ARRAY, items: str } as const;

function obj(properties: Record<string, ResponseSchema>): ResponseSchema {
  return {
    type: SchemaType.OBJECT,
    properties,
    required: Object.keys(properties),
  } as ResponseSchema;
}

const actividad = obj({
  titulo: str,
  descripcion: str,
  duracionMinutos: num,
  materiales: strArray,
} as Record<string, ResponseSchema>);

const dua = obj({
  representacion: strArray,
  accionExpresion: strArray,
  motivacionParticipacion: strArray,
  ajustesPIAR: strArray,
} as Record<string, ResponseSchema>);

const responseSchemas: Record<TipoRecurso, ResponseSchema> = {
  planeacion: obj({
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
      exploracion: actividad,
      estructuracion: actividad,
      practica: actividad,
      transferencia: actividad,
      valoracion: actividad,
    }),
    materialesBajoCosto: strArray,
    adaptacionesDUA: dua,
    evidenciasAprendizaje: strArray,
  } as Record<string, ResponseSchema>),
  taller: obj({
    titulo: str,
    grado: num,
    area: str,
    instrucciones: str,
    secciones: {
      type: SchemaType.ARRAY,
      items: obj({
        titulo: str,
        actividades: {
          type: SchemaType.ARRAY,
          items: obj({ enunciado: str, tipo: str } as Record<string, ResponseSchema>),
        },
      } as Record<string, ResponseSchema>),
    },
    materialesBajoCosto: strArray,
    adaptacionesDUA: dua,
  } as Record<string, ResponseSchema>),
  rubrica: obj({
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
      } as Record<string, ResponseSchema>),
    },
  } as Record<string, ResponseSchema>),
  seguimiento: obj({
    titulo: str,
    grado: num,
    area: str,
    propositoEducacionInicial: str,
    actividadRectora: str,
    indicadoresDesarrollo: {
      type: SchemaType.ARRAY,
      items: obj({
        dimension: str,
        aspectoObservar: str,
        enProceso: str,
        consolidado: str,
        evidenciaObservacion: str,
      } as Record<string, ResponseSchema>),
    },
    guiaRegistroAnecdotico: strArray,
    recomendacionesFamilias: strArray,
  } as Record<string, ResponseSchema>),
  dua: obj({
    titulo: str,
    grado: num,
    area: str,
    adaptaciones: dua,
    actividadesBajoCosto: { type: SchemaType.ARRAY, items: actividad },
  } as Record<string, ResponseSchema>),
} as Record<TipoRecurso, ResponseSchema>;

const TIPO_LABEL: Record<TipoRecurso, string> = {
  planeacion: "una planeación de clase completa",
  taller: "un taller o guía imprimible para estudiantes",
  rubrica: "una rúbrica de evaluación (Superior, Alto, Básico, Bajo)",
  seguimiento: "una guía de seguimiento cualitativo al desarrollo integral (Documento 25 MEN)",
  dua: "un conjunto de adaptaciones DUA/PIAR con actividades de material reciclable",
};

function buildUserPrompt(input: GenerateRequest): string {
  const preschool = isPreschoolGrade(input.grado);
  const gradeLabel = formatGradeLabel(input.grado);
  const areaLabel = preschool ? `Actividad rectora / Enfoque: ${input.area}.` : `Área: ${input.area}.`;
  const tipoSolicitado =
    preschool && input.tipoRecurso === "taller"
      ? "una experiencia pedagógica lúdica o ficha sensorial imprimible para primera infancia (sin lectura compleja)"
      : TIPO_LABEL[input.tipoRecurso];

  return [
    `Genera ${tipoSolicitado}.`,
    `Grado: ${gradeLabel} (valor numérico del campo grado: ${input.grado}).`,
    areaLabel,
    "Reproduce exactamente el nombre del área en el campo area, incluidas las tildes.",
    `Tema o experiencia central: ${input.tema}.`,
    `Duración de la experiencia/clase: ${input.duracionMinutos} minutos.`,
    input.materialReciclable
      ? "Usa preferiblemente material reciclable, natural o de bajo costo."
      : "Puedes usar materiales convencionales de aula.",
    input.incluirAdaptacionDUA
      ? "Incluye adaptaciones DUA y ajustes razonables para PIAR."
      : "Incluye adaptaciones DUA básicas.",
    input.contextoAdicional ? `Contexto adicional del docente: ${input.contextoAdicional}` : "",
    "Los campos grado y duracionMinutos deben ser numéricos y coincidir exactamente con los datos indicados.",
  ]
    .filter(Boolean)
    .join("\n");
}

let vertex: VertexAI | null = null;

export interface ServiceAccountCredentials {
  client_email: string;
  private_key: string;
  [key: string]: unknown;
}

/** Parsea credenciales de cuenta de servicio GCP desde JSON crudo o Base64. */
export function parseGcpServiceAccountCredentials(
  raw: string,
): ServiceAccountCredentials {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new AppError(
      "La variable GCP_SERVICE_ACCOUNT_JSON no contiene un JSON de cuenta de servicio válido.",
      500,
      "CONFIG_ERROR",
    );
  }

  let parsed: unknown;
  try {
    const jsonText = trimmed.startsWith("{")
      ? trimmed
      : Buffer.from(trimmed, "base64").toString("utf8");
    parsed = JSON.parse(jsonText);
  } catch {
    throw new AppError(
      "La variable GCP_SERVICE_ACCOUNT_JSON no contiene un JSON de cuenta de servicio válido.",
      500,
      "CONFIG_ERROR",
    );
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    Array.isArray(parsed) ||
    typeof (parsed as Record<string, unknown>).client_email !== "string" ||
    !(parsed as Record<string, unknown>).client_email ||
    typeof (parsed as Record<string, unknown>).private_key !== "string" ||
    !(parsed as Record<string, unknown>).private_key
  ) {
    throw new AppError(
      "La variable GCP_SERVICE_ACCOUNT_JSON no contiene un JSON de cuenta de servicio válido.",
      500,
      "CONFIG_ERROR",
    );
  }

  const record = parsed as Record<string, unknown>;
  return {
    ...record,
    client_email: (record.client_email as string).trim(),
    private_key: (record.private_key as string).replace(/\\n/g, "\n"),
  };
}

export function getVertex(): VertexAI {
  const project = process.env.GCP_PROJECT_ID;
  const location = process.env.GCP_LOCATION ?? "global";
  if (!project) {
    throw new AppError(
      "Falta configurar GCP_PROJECT_ID en el servidor.",
      500,
      "CONFIG_ERROR",
    );
  }
  if (!vertex) {
    const rawCredentials = process.env.GCP_SERVICE_ACCOUNT_JSON;
    const credentials = rawCredentials?.trim()
      ? parseGcpServiceAccountCredentials(rawCredentials)
      : undefined;

    vertex = new VertexAI({
      project,
      location,
      apiEndpoint: location === "global" ? "aiplatform.googleapis.com" : undefined,
      ...(credentials ? { googleAuthOptions: { credentials } } : {}),
    });
  }
  return vertex;
}

/** Genera un recurso pedagógico estructurado y lo valida con Zod. */
export async function generatePedagogicalResource(
  input: GenerateRequest,
): Promise<GenerateResponse> {
  const systemPrompt = isPreschoolGrade(input.grado)
    ? PRESCHOOL_SYSTEM_PROMPT
    : SYSTEM_PROMPT;
  const model = getVertex().getGenerativeModel({
    model: MODEL_NAME,
    systemInstruction: { role: "system", parts: [{ text: systemPrompt }] },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: responseSchemas[input.tipoRecurso],
      temperature: 0.6,
      maxOutputTokens: 8192,
    },
  });

  let text: string | undefined;
  try {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: buildUserPrompt(input) }] }],
    });
    text = result.response.candidates?.[0]?.content?.parts?.[0]?.text;
  } catch {
    throw new AppError(
      "No fue posible contactar el servicio de IA.",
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

  const validation = outputSchemas[input.tipoRecurso].safeParse(parsed);
  if (!validation.success) {
    throw new AppError(
      "La respuesta de la IA no cumple el esquema esperado. Intenta de nuevo.",
      502,
      "AI_SCHEMA_MISMATCH",
    );
  }

  return {
    tipoRecurso: input.tipoRecurso,
    contenido: validation.data,
  } as GenerateResponse;
}
