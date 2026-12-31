import {
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { formatGradeLabel, isPreschoolGrade } from "@/lib/grades";
import type { AnyResource } from "@/schemas/allResources";
import type {
  Dua,
  Planeacion,
  Rubrica,
  Seguimiento,
  Taller,
} from "@/schemas/pedagogicalSchemas";
import type {
  PlaneadorAnual,
  PlaneadorDiario,
  PlaneadorMensual,
  PlaneadorSemanal,
} from "@/schemas/plannerSchemas";
import {
  formatExportDate,
  RESOURCE_TYPE_LABELS,
  type ExportDocumentMetadata,
} from "./exportMetadata";

const TABLE_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
  bottom: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
  left: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
  right: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
  insideVertical: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
};

function heading(text: string, level: (typeof HeadingLevel)[keyof typeof HeadingLevel] = HeadingLevel.HEADING_2) {
  return new Paragraph({
    text,
    heading: level,
    spacing: { before: 220, after: 100 },
  });
}

function bodyParagraph(text: string) {
  return new Paragraph({
    children: [new TextRun({ text, size: 22 })],
    spacing: { after: 100 },
  });
}

function bulletList(items: string[]) {
  return items.map(
    (item) =>
      new Paragraph({
        children: [new TextRun({ text: item, size: 22 })],
        bullet: { level: 0 },
        spacing: { after: 60 },
      }),
  );
}

function headerCell(text: string, widthPct?: number) {
  return new TableCell({
    width: widthPct ? { size: widthPct, type: WidthType.PERCENTAGE } : undefined,
    shading: { type: ShadingType.CLEAR, fill: "E0E7FF" },
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold: true, size: 20, color: "1E1B4B" })],
      }),
    ],
  });
}

function textCell(text: string, bold = false, widthPct?: number) {
  return new TableCell({
    width: widthPct ? { size: widthPct, type: WidthType.PERCENTAGE } : undefined,
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold, size: 20 })],
      }),
    ],
  });
}

function buildHeaderSection(
  title: string,
  tipoLabel: string,
  meta: ExportDocumentMetadata,
): Paragraph[] {
  const areaPrefix = isPreschoolGrade(meta.grade)
    ? "Actividad rectora / Enfoque"
    : "Área";
  const parts: Paragraph[] = [
    new Paragraph({
      children: [new TextRun({ text: tipoLabel.toUpperCase(), bold: true, size: 18, color: "4338CA" })],
      spacing: { after: 40 },
    }),
    heading(title, HeadingLevel.HEADING_1),
    bodyParagraph(
      `${areaPrefix}: ${meta.area}  |  Grado: ${formatGradeLabel(meta.grade)}  |  Tema: ${meta.topic}`,
    ),
  ];

  const institutional: string[] = [];
  if (meta.institution) institutional.push(`Institución: ${meta.institution}`);
  if (meta.teacherName) institutional.push(`Docente: ${meta.teacherName}`);
  institutional.push(`Fecha: ${formatExportDate(meta.generatedAt)}`);
  parts.push(bodyParagraph(institutional.join("  |  ")));

  return parts;
}

function buildDuaSection(dua: Planeacion["adaptacionesDUA"]): Paragraph[] {
  return [
    heading("Adaptaciones DUA / PIAR"),
    heading("Representación", HeadingLevel.HEADING_3),
    ...bulletList(dua.representacion),
    heading("Acción y expresión", HeadingLevel.HEADING_3),
    ...bulletList(dua.accionExpresion),
    heading("Motivación y participación", HeadingLevel.HEADING_3),
    ...bulletList(dua.motivacionParticipacion),
    heading("Ajustes razonables PIAR", HeadingLevel.HEADING_3),
    ...bulletList(dua.ajustesPIAR),
  ];
}

function buildPlaneacionChildren(data: Planeacion, meta: ExportDocumentMetadata) {
  const fasesMeta = [
    ["exploracion", "1. Exploración"],
    ["estructuracion", "2. Estructuración"],
    ["practica", "3. Práctica"],
    ["transferencia", "4. Transferencia"],
    ["valoracion", "5. Valoración"],
  ] as const;

  const faseRows = [
    new TableRow({
      children: [
        headerCell("Fase", 22),
        headerCell("Actividad y desarrollo", 50),
        headerCell("Duración", 10),
        headerCell("Materiales", 18),
      ],
    }),
    ...fasesMeta.map(([key, label]) => {
      const f = data.fases[key];
      return new TableRow({
        children: [
          textCell(`${label}\n${f.titulo}`, true, 22),
          textCell(f.descripcion, false, 50),
          textCell(`${f.duracionMinutos} min`, false, 10),
          textCell(f.materiales.join(", ") || "—", false, 18),
        ],
      });
    }),
  ];

  return [
    ...buildHeaderSection(data.titulo, RESOURCE_TYPE_LABELS.planeacion, meta),
    bodyParagraph(`Duración total: ${data.duracionMinutos} minutos`),
    heading("Objetivo de aprendizaje"),
    bodyParagraph(data.objetivoAprendizaje),
    heading("Derechos Básicos de Aprendizaje (DBA)"),
    ...bulletList(data.dba),
    heading("Estándar básico de competencia"),
    bodyParagraph(data.estandarBasico),
    heading("Competencias"),
    ...bulletList(data.competencias),
    heading("Desarrollo de la clase"),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: TABLE_BORDERS,
      rows: faseRows,
    }),
    heading("Materiales reciclables / de bajo costo"),
    ...bulletList(data.materialesBajoCosto),
    ...buildDuaSection(data.adaptacionesDUA),
    heading("Evidencias de aprendizaje"),
    ...bulletList(data.evidenciasAprendizaje),
  ];
}

function buildTallerChildren(data: Taller, meta: ExportDocumentMetadata) {
  const children: Array<Paragraph | Table> = [
    ...buildHeaderSection(data.titulo, RESOURCE_TYPE_LABELS.taller, meta),
    bodyParagraph("Nombre del estudiante: __________________________________________   Fecha: _______________"),
    heading("Instrucciones"),
    bodyParagraph(data.instrucciones),
  ];

  data.secciones.forEach((sec, idx) => {
    children.push(heading(`${idx + 1}. ${sec.titulo}`));
    sec.actividades.forEach((act, aIdx) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `${idx + 1}.${aIdx + 1} [${act.tipo}] `, bold: true, size: 22 }),
            new TextRun({ text: act.enunciado, size: 22 }),
          ],
          spacing: { before: 80, after: 60 },
        }),
      );
      children.push(bodyParagraph("Respuesta: ________________________________________________________________________"));
    });
  });

  children.push(heading("Materiales de bajo costo"), ...bulletList(data.materialesBajoCosto));
  children.push(...buildDuaSection(data.adaptacionesDUA));
  return children;
}

function buildRubricaChildren(data: Rubrica, meta: ExportDocumentMetadata) {
  const rows = [
    new TableRow({
      children: [
        headerCell("Criterio", 20),
        headerCell("Superior", 20),
        headerCell("Alto", 20),
        headerCell("Básico", 20),
        headerCell("Bajo", 20),
      ],
    }),
    ...data.criterios.map(
      (c) =>
        new TableRow({
          children: [
            textCell(c.criterio, true, 20),
            textCell(c.superior, false, 20),
            textCell(c.alto, false, 20),
            textCell(c.basico, false, 20),
            textCell(c.bajo, false, 20),
          ],
        }),
    ),
  ];

  return [
    ...buildHeaderSection(data.titulo, RESOURCE_TYPE_LABELS.rubrica, meta),
    heading("Matriz de valoración (Decreto 1290 / SIEE)"),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: TABLE_BORDERS,
      rows,
    }),
  ];
}

function buildSeguimientoTable(data: Seguimiento): Table {
  const rows = [
    new TableRow({
      children: [
        headerCell("Dimensión", 16),
        headerCell("Aspecto a observar", 22),
        headerCell("En proceso", 22),
        headerCell("Consolidado", 22),
        headerCell("Evidencia observable", 18),
      ],
    }),
    ...data.indicadoresDesarrollo.map(
      (ind) =>
        new TableRow({
          children: [
            textCell(ind.dimension, true, 16),
            textCell(ind.aspectoObservar, false, 22),
            textCell(ind.enProceso, false, 22),
            textCell(ind.consolidado, false, 22),
            textCell(ind.evidenciaObservacion, false, 18),
          ],
        }),
    ),
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: TABLE_BORDERS,
    rows,
  });
}

function buildSeguimientoChildren(data: Seguimiento, meta: ExportDocumentMetadata) {
  return [
    ...buildHeaderSection(data.titulo, RESOURCE_TYPE_LABELS.seguimiento, meta),
    heading("Propósito de la educación inicial"),
    bodyParagraph(data.propositoEducacionInicial),
    bodyParagraph(`Actividad rectora priorizada: ${data.actividadRectora}`),
    heading("Matriz de seguimiento cualitativo (Documento 25 MEN)"),
    buildSeguimientoTable(data),
    heading("Guía para registro anecdótico"),
    ...bulletList(data.guiaRegistroAnecdotico),
    heading("Recomendaciones para las familias"),
    ...bulletList(data.recomendacionesFamilias),
  ];
}

function buildDuaChildren(data: Dua, meta: ExportDocumentMetadata) {
  const rows = [
    new TableRow({
      children: [
        headerCell("Actividad", 26),
        headerCell("Descripción", 46),
        headerCell("Duración", 10),
        headerCell("Materiales", 18),
      ],
    }),
    ...data.actividadesBajoCosto.map(
      (act) =>
        new TableRow({
          children: [
            textCell(act.titulo, true, 26),
            textCell(act.descripcion, false, 46),
            textCell(`${act.duracionMinutos} min`, false, 10),
            textCell(act.materiales.join(", ") || "—", false, 18),
          ],
        }),
    ),
  ];

  return [
    ...buildHeaderSection(data.titulo, RESOURCE_TYPE_LABELS.dua, meta),
    ...buildDuaSection(data.adaptaciones),
    heading("Actividades con material reciclable o de bajo costo"),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: TABLE_BORDERS,
      rows,
    }),
  ];
}

function buildPlannerCalendarParagraphs(
  calendario: PlaneadorDiario["calendario"],
): Paragraph[] {
  const parts: Paragraph[] = [
    bodyParagraph(
      `Proyección escolar ${calendario.academicYear}: ${calendario.scopeLabel} · ${calendario.totalInstructionalWeeks} semanas lectivas (${calendario.weeklyHours} h/sem) · ${calendario.totalRecessWeeks} semanas de receso descontadas.`,
    ),
  ];
  if (calendario.recessSummary.length > 0) {
    parts.push(
      bodyParagraph(`Recesos descontados: ${calendario.recessSummary.join(" | ")}`),
    );
  }
  return parts;
}

function buildPlaneadorDiarioChildren(data: PlaneadorDiario, meta: ExportDocumentMetadata) {
  const fasesMeta = [
    ["exploracion", "1. Exploración"],
    ["estructuracion", "2. Estructuración"],
    ["practica", "3. Práctica"],
    ["transferencia", "4. Transferencia"],
    ["valoracion", "5. Valoración"],
  ] as const;

  const faseRows = [
    new TableRow({
      children: [
        headerCell("Fase", 22),
        headerCell("Actividad y desarrollo", 50),
        headerCell("Duración", 10),
        headerCell("Materiales", 18),
      ],
    }),
    ...fasesMeta.map(([key, label]) => {
      const f = data.planeacion.fases[key];
      return new TableRow({
        children: [
          textCell(`${label}\n${f.titulo}`, true, 22),
          textCell(f.descripcion, false, 50),
          textCell(`${f.duracionMinutos} min`, false, 10),
          textCell(f.materiales.join(", ") || "—", false, 18),
        ],
      });
    }),
  ];

  const evaluationBlocks: Array<Paragraph | Table> = [];
  if (data.rubricaSIEE) {
    const rubricaRows = [
      new TableRow({
        children: [
          headerCell("Criterio", 20),
          headerCell("Superior", 20),
          headerCell("Alto", 20),
          headerCell("Básico", 20),
          headerCell("Bajo", 20),
        ],
      }),
      ...data.rubricaSIEE.criterios.map(
        (c) =>
          new TableRow({
            children: [
              textCell(c.criterio, true, 20),
              textCell(c.superior, false, 20),
              textCell(c.alto, false, 20),
              textCell(c.basico, false, 20),
              textCell(c.bajo, false, 20),
            ],
          }),
      ),
    ];
    evaluationBlocks.push(
      heading("Rúbrica de evaluación formativa (Decreto 1290 / SIEE)"),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: TABLE_BORDERS,
        rows: rubricaRows,
      }),
    );
  } else if (data.seguimientoDesarrollo) {
    evaluationBlocks.push(
      heading("Seguimiento cualitativo al desarrollo integral (Documento 25 MEN)"),
      bodyParagraph(data.seguimientoDesarrollo.propositoEducacionInicial),
      buildSeguimientoTable(data.seguimientoDesarrollo),
    );
  }

  return [
    ...buildHeaderSection(data.titulo, RESOURCE_TYPE_LABELS.planeador_diario, meta),
    ...buildPlannerCalendarParagraphs(data.calendario),
    bodyParagraph(
      `Fecha: ${data.fecha}  |  Periodo: ${data.periodo}  |  Duración: ${data.duracionMinutos} min`,
    ),
    heading("Matriz de articulación MEN"),
    bodyParagraph(`EBC / Bases Curriculares: ${data.matrizArticulacionMEN.ebc}`),
    bodyParagraph(`DBA / Desarrollo integral: ${data.matrizArticulacionMEN.dba}`),
    bodyParagraph(`Evidencia: ${data.matrizArticulacionMEN.evidenciaDba}`),
    bodyParagraph(`Malla / Actividad rectora: ${data.matrizArticulacionMEN.mallaDidactica}`),
    heading("Objetivo / Propósito"),
    bodyParagraph(data.planeacion.objetivoAprendizaje),
    heading("Secuencia pedagógica (5 momentos / fases)"),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: TABLE_BORDERS,
      rows: faseRows,
    }),
    heading("Materiales reciclables / de bajo costo"),
    ...bulletList(data.planeacion.materialesBajoCosto),
    ...buildDuaSection(data.planeacion.adaptacionesDUA),
    heading("Evidencias de aprendizaje / observación"),
    ...bulletList(data.planeacion.evidenciasAprendizaje),
    ...evaluationBlocks,
  ];
}

function buildPlaneadorSemanalChildren(data: PlaneadorSemanal, meta: ExportDocumentMetadata) {
  const sessionRows = [
    new TableRow({
      children: [
        headerCell("Día", 12),
        headerCell("Foco Malla", 18),
        headerCell("Tema", 18),
        headerCell("Actividad central", 30),
        headerCell("Evidencia diaria", 22),
      ],
    }),
    ...data.sesiones.map(
      (s) =>
        new TableRow({
          children: [
            textCell(s.diaNombre, true, 12),
            textCell(s.focoMalla, false, 18),
            textCell(s.tema, false, 18),
            textCell(s.actividadCentral, false, 30),
            textCell(s.evidenciaDiaria, false, 22),
          ],
        }),
    ),
  ];

  return [
    ...buildHeaderSection(data.titulo, RESOURCE_TYPE_LABELS.planeador_semanal, meta),
    ...buildPlannerCalendarParagraphs(data.calendario),
    bodyParagraph(
      `Semana lectiva ${data.numeroSemanaLectiva} (${data.rangoFechas})  |  Periodo ${data.periodo}  |  ${data.horasSemanales} h/semana`,
    ),
    heading(`Unidad: ${data.unidad}`),
    bodyParagraph(data.metaSemanal),
    heading("Factores EBC"),
    ...bulletList(data.factoresEbc),
    heading("Derechos Básicos de Aprendizaje (DBA)"),
    ...bulletList(data.dba),
    heading("Sesiones de la semana"),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: TABLE_BORDERS,
      rows: sessionRows,
    }),
    heading("Materiales de bajo costo"),
    ...bulletList(data.materialesBajoCosto),
    ...buildDuaSection(data.adaptacionesDUA),
    heading("Evaluación formativa semanal"),
    bodyParagraph(data.evaluacionFormativaSemanal),
  ];
}

function buildPlaneadorMensualChildren(data: PlaneadorMensual, meta: ExportDocumentMetadata) {
  const weekRows = [
    new TableRow({
      children: [
        headerCell("Semana", 14),
        headerCell("Unidad / Tema", 22),
        headerCell("Énfasis Malla", 20),
        headerCell("Actividades clave", 26),
        headerCell("Evidencia semanal", 18),
      ],
    }),
    ...data.semanas.map(
      (w) =>
        new TableRow({
          children: [
            textCell(`Sem. ${w.numeroSemanaLectiva} (P${w.periodo})\n${w.rangoFechas}`, true, 14),
            textCell(w.unidadTema, false, 22),
            textCell(w.enfasisMalla, false, 20),
            textCell(w.actividadesClave.join(" · "), false, 26),
            textCell(w.evidenciaSemanal, false, 18),
          ],
        }),
    ),
  ];

  return [
    ...buildHeaderSection(data.titulo, RESOURCE_TYPE_LABELS.planeador_mensual, meta),
    ...buildPlannerCalendarParagraphs(data.calendario),
    bodyParagraph(
      `Mes: ${data.mesNombre}  |  Semanas lectivas reales: ${data.semanasLectivasMes} (${data.horasMes} h)  |  Recesos descontados: ${data.recesosDescontados.join(", ") || "Ninguno"}`,
    ),
    heading("Propósito mensual"),
    bodyParagraph(data.propositoMensual),
    heading("Factores EBC"),
    ...bulletList(data.factoresEbc),
    heading("Derechos Básicos de Aprendizaje (DBA)"),
    ...bulletList(data.dba),
    heading("Distribución por semanas lectivas"),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: TABLE_BORDERS,
      rows: weekRows,
    }),
    heading("Materiales de bajo costo"),
    ...bulletList(data.materialesBajoCosto),
    ...buildDuaSection(data.adaptacionesDUA),
    heading("Producto mensual"),
    bodyParagraph(data.productoMensual),
  ];
}

function buildPlaneadorAnualChildren(data: PlaneadorAnual, meta: ExportDocumentMetadata) {
  const periodRows = [
    new TableRow({
      children: [
        headerCell("Periodo", 14),
        headerCell("Eje y pregunta", 24),
        headerCell("DBA / EBC / Malla", 26),
        headerCell("Unidades clave", 18),
        headerCell("Producto y SIEE", 18),
      ],
    }),
    ...data.periodos.map(
      (p) =>
        new TableRow({
          children: [
            textCell(
              `Periodo ${p.numero}\n${p.semanasLectivas} sem.\n${p.rangoFechas}${p.recesosDescontados.length > 0 ? `\nDescuenta: ${p.recesosDescontados.join(", ")}` : ""}`,
              true,
              14,
            ),
            textCell(`${p.ejeIntegrador}\n\n${p.preguntaOrientadora}`, false, 24),
            textCell(
              `DBA: ${p.dbaCodigos.join(", ")}\nEBC: ${p.factoresEbc.join(", ")}\nMalla: ${p.enfasisMalla}`,
              false,
              26,
            ),
            textCell(p.unidadesClave.join("\n"), false, 18),
            textCell(`${p.productoPeriodo}\n\nSIEE: ${p.criterioEvaluacionSIEE}`, false, 18),
          ],
        }),
    ),
  ];

  return [
    ...buildHeaderSection(data.titulo, RESOURCE_TYPE_LABELS.planeador_anual, meta),
    ...buildPlannerCalendarParagraphs(data.calendario),
    bodyParagraph(
      `Año lectivo ${data.anioLectivo}  |  ${data.totalSemanasLectivas} semanas lectivas  |  ${data.totalHorasAnuales} horas anuales (${data.intensidadHorariaSemanal} h/sem)`,
    ),
    heading("Marco normativo"),
    ...bulletList(data.marcoNormativo),
    heading("Enfoque anual del área"),
    bodyParagraph(data.enfoqueAnual),
    heading("Estándares Básicos de Competencias (EBC del ciclo)"),
    ...bulletList(data.ebcCiclo.map((e) => `${e.factor}: ${e.enunciadoCiclo}`)),
    heading("Derechos Básicos de Aprendizaje (DBA)"),
    ...bulletList(
      data.dbaAnuales.map((d) => `${d.codigo} (Periodos ${d.periodos.join(", ")}): ${d.enunciado}`),
    ),
    heading("Matriz anual por periodos"),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: TABLE_BORDERS,
      rows: periodRows,
    }),
    heading("Estrategia DUA / PIAR anual"),
    bodyParagraph(data.estrategiaDUAAnual),
    heading("Materiales de bajo costo sugeridos"),
    ...bulletList(data.materialesBajoCostoAnuales),
  ];
}

/** Genera un documento .docx estructurado para cualquiera de los 8 tipos de recurso. */
export async function generateDocxBuffer(
  resource: AnyResource,
  metadata: ExportDocumentMetadata,
): Promise<Buffer> {
  let children: Array<Paragraph | Table>;
  switch (resource.tipoRecurso) {
    case "planeacion":
      children = buildPlaneacionChildren(resource.contenido, metadata);
      break;
    case "taller":
      children = buildTallerChildren(resource.contenido, metadata);
      break;
    case "rubrica":
      children = buildRubricaChildren(resource.contenido, metadata);
      break;
    case "seguimiento":
      children = buildSeguimientoChildren(resource.contenido, metadata);
      break;
    case "dua":
      children = buildDuaChildren(resource.contenido, metadata);
      break;
    case "planeador_diario":
      children = buildPlaneadorDiarioChildren(resource.contenido, metadata);
      break;
    case "planeador_semanal":
      children = buildPlaneadorSemanalChildren(resource.contenido, metadata);
      break;
    case "planeador_mensual":
      children = buildPlaneadorMensualChildren(resource.contenido, metadata);
      break;
    case "planeador_anual":
      children = buildPlaneadorAnualChildren(resource.contenido, metadata);
      break;
  }

  const doc = new Document({
    sections: [{ children }],
  });

  return Packer.toBuffer(doc);
}
