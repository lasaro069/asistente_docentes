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
import type {
  Dua,
  GenerateResponse,
  Planeacion,
  Rubrica,
  Taller,
} from "@/schemas/pedagogicalSchemas";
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
  const parts: Paragraph[] = [
    new Paragraph({
      children: [new TextRun({ text: tipoLabel.toUpperCase(), bold: true, size: 18, color: "4338CA" })],
      spacing: { after: 40 },
    }),
    heading(title, HeadingLevel.HEADING_1),
    bodyParagraph(`Área: ${meta.area}  |  Grado: ${meta.grade}.° de primaria  |  Tema: ${meta.topic}`),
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

/** Genera un documento .docx estructurado para cualquiera de los 4 tipos de recurso. */
export async function generateDocxBuffer(
  resource: GenerateResponse,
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
    case "dua":
      children = buildDuaChildren(resource.contenido, metadata);
      break;
  }

  const doc = new Document({
    sections: [{ children }],
  });

  return Packer.toBuffer(doc);
}
