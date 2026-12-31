import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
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

class PdfCursor {
  public y = 18;
  private readonly margin = 15;
  private readonly pageWidth: number;
  private readonly pageHeight: number;
  private readonly contentWidth: number;

  constructor(public readonly doc: jsPDF) {
    this.pageWidth = doc.internal.pageSize.getWidth();
    this.pageHeight = doc.internal.pageSize.getHeight();
    this.contentWidth = this.pageWidth - this.margin * 2;
  }

  ensureSpace(heightNeeded: number) {
    if (this.y + heightNeeded > this.pageHeight - 18) {
      this.doc.addPage();
      this.y = this.margin;
    }
  }

  addTitle(eyebrow: string, title: string, meta: ExportDocumentMetadata) {
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(9);
    this.doc.setTextColor(67, 56, 202);
    this.doc.text(eyebrow.toUpperCase(), this.margin, this.y);
    this.y += 6;

    this.doc.setFontSize(16);
    this.doc.setTextColor(15, 23, 42);
    const titleLines = this.doc.splitTextToSize(title, this.contentWidth) as string[];
    this.doc.text(titleLines, this.margin, this.y);
    this.y += titleLines.length * 7 + 2;

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(10);
    this.doc.setTextColor(71, 85, 105);
    const line1 = `Área: ${meta.area}  |  Grado: ${meta.grade}.° de primaria  |  Tema: ${meta.topic}`;
    const line1Wrapped = this.doc.splitTextToSize(line1, this.contentWidth) as string[];
    this.doc.text(line1Wrapped, this.margin, this.y);
    this.y += line1Wrapped.length * 5;

    const institutional: string[] = [];
    if (meta.institution) institutional.push(`Institución: ${meta.institution}`);
    if (meta.teacherName) institutional.push(`Docente: ${meta.teacherName}`);
    institutional.push(`Fecha: ${formatExportDate(meta.generatedAt)}`);
    const line2Wrapped = this.doc.splitTextToSize(institutional.join("  |  "), this.contentWidth) as string[];
    this.doc.text(line2Wrapped, this.margin, this.y);
    this.y += line2Wrapped.length * 5 + 3;

    this.doc.setDrawColor(203, 213, 225);
    this.doc.line(this.margin, this.y, this.pageWidth - this.margin, this.y);
    this.y += 6;
  }

  addSectionHeading(text: string) {
    this.ensureSpace(12);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(11);
    this.doc.setTextColor(30, 41, 59);
    this.doc.text(text, this.margin, this.y);
    this.y += 6;
  }

  addParagraph(text: string, bold = false) {
    this.doc.setFont("helvetica", bold ? "bold" : "normal");
    this.doc.setFontSize(10);
    this.doc.setTextColor(51, 65, 85);
    const lines = this.doc.splitTextToSize(text, this.contentWidth) as string[];
    for (const line of lines) {
      this.ensureSpace(6);
      this.doc.text(line, this.margin, this.y);
      this.y += 5;
    }
    this.y += 2;
  }

  addBullets(items: string[]) {
    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(10);
    this.doc.setTextColor(51, 65, 85);
    for (const item of items) {
      const lines = this.doc.splitTextToSize(`• ${item}`, this.contentWidth - 3) as string[];
      this.ensureSpace(lines.length * 5 + 2);
      this.doc.text(lines, this.margin + 2, this.y);
      this.y += lines.length * 5 + 1;
    }
    this.y += 2;
  }

  addTable(head: string[], body: string[][]) {
    autoTable(this.doc, {
      startY: this.y,
      margin: { left: this.margin, right: this.margin },
      head: [head],
      body,
      styles: { font: "helvetica", fontSize: 9, cellPadding: 3, textColor: [30, 41, 59] },
      headStyles: { fillColor: [67, 56, 202], textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    const lastAutoTable = (this.doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
    this.y = (lastAutoTable?.finalY ?? this.y) + 7;
  }
}

function addDuaToPdf(cursor: PdfCursor, dua: Planeacion["adaptacionesDUA"]) {
  cursor.addSectionHeading("Adaptaciones DUA / PIAR");
  cursor.addParagraph("Representación", true);
  cursor.addBullets(dua.representacion);
  cursor.addParagraph("Acción y expresión", true);
  cursor.addBullets(dua.accionExpresion);
  cursor.addParagraph("Motivación y participación", true);
  cursor.addBullets(dua.motivacionParticipacion);
  cursor.addParagraph("Ajustes razonables PIAR", true);
  cursor.addBullets(dua.ajustesPIAR);
}

function renderPlaneacion(cursor: PdfCursor, data: Planeacion, meta: ExportDocumentMetadata) {
  cursor.addTitle(data.titulo, RESOURCE_TYPE_LABELS.planeacion, meta);
  cursor.addParagraph(`Duración estimada: ${data.duracionMinutos} minutos`, true);
  cursor.addSectionHeading("Objetivo de aprendizaje");
  cursor.addParagraph(data.objetivoAprendizaje);
  cursor.addSectionHeading("Derechos Básicos de Aprendizaje (DBA)");
  cursor.addBullets(data.dba);
  cursor.addSectionHeading("Estándar básico de competencia");
  cursor.addParagraph(data.estandarBasico);
  cursor.addSectionHeading("Competencias");
  cursor.addBullets(data.competencias);

  cursor.addSectionHeading("Desarrollo de la clase");
  const fases = [
    ["1. Exploración", data.fases.exploracion],
    ["2. Estructuración", data.fases.estructuracion],
    ["3. Práctica", data.fases.practica],
    ["4. Transferencia", data.fases.transferencia],
    ["5. Valoración", data.fases.valoracion],
  ] as const;

  cursor.addTable(
    ["Fase", "Actividad", "Tiempo", "Materiales"],
    fases.map(([label, f]) => [
      `${label}\n${f.titulo}`,
      f.descripcion,
      `${f.duracionMinutos} min`,
      f.materiales.join(", ") || "—",
    ]),
  );

  cursor.addSectionHeading("Materiales reciclables / de bajo costo");
  cursor.addBullets(data.materialesBajoCosto);
  addDuaToPdf(cursor, data.adaptacionesDUA);
  cursor.addSectionHeading("Evidencias de aprendizaje");
  cursor.addBullets(data.evidenciasAprendizaje);
}

function renderTaller(cursor: PdfCursor, data: Taller, meta: ExportDocumentMetadata) {
  cursor.addTitle(data.titulo, RESOURCE_TYPE_LABELS.taller, meta);
  cursor.addParagraph(
    "Nombre del estudiante: _____________________________________   Fecha: ____________",
  );
  cursor.addSectionHeading("Instrucciones");
  cursor.addParagraph(data.instrucciones);

  data.secciones.forEach((sec, sIdx) => {
    cursor.addSectionHeading(`${sIdx + 1}. ${sec.titulo}`);
    sec.actividades.forEach((act, aIdx) => {
      cursor.addParagraph(`${sIdx + 1}.${aIdx + 1} [${act.tipo}] ${act.enunciado}`);
      cursor.addParagraph("Respuesta: ______________________________________________________________");
    });
  });

  cursor.addSectionHeading("Materiales de bajo costo");
  cursor.addBullets(data.materialesBajoCosto);
  addDuaToPdf(cursor, data.adaptacionesDUA);
}

function renderRubrica(cursor: PdfCursor, data: Rubrica, meta: ExportDocumentMetadata) {
  cursor.addTitle(data.titulo, RESOURCE_TYPE_LABELS.rubrica, meta);
  cursor.addSectionHeading("Matriz de valoración (Decreto 1290 / SIEE)");
  cursor.addTable(
    ["Criterio", "Superior", "Alto", "Básico", "Bajo"],
    data.criterios.map((c) => [c.criterio, c.superior, c.alto, c.basico, c.bajo]),
  );
}

function renderDua(cursor: PdfCursor, data: Dua, meta: ExportDocumentMetadata) {
  cursor.addTitle(data.titulo, RESOURCE_TYPE_LABELS.dua, meta);
  addDuaToPdf(cursor, data.adaptaciones);
  cursor.addSectionHeading("Actividades con material reciclable o de bajo costo");
  cursor.addTable(
    ["Actividad", "Descripción", "Tiempo", "Materiales"],
    data.actividadesBajoCosto.map((act) => [
      act.titulo,
      act.descripcion,
      `${act.duracionMinutos} min`,
      act.materiales.join(", ") || "—",
    ]),
  );
}

/** Genera un archivo PDF en memoria para cualquiera de los 4 tipos de recurso. */
export function generatePdfBytes(
  resource: GenerateResponse,
  metadata: ExportDocumentMetadata,
): Uint8Array {
  const orientation = resource.tipoRecurso === "rubrica" ? "landscape" : "portrait";
  const doc = new jsPDF({ orientation, unit: "mm", format: "letter" });
  const cursor = new PdfCursor(doc);

  switch (resource.tipoRecurso) {
    case "planeacion":
      renderPlaneacion(cursor, resource.contenido, metadata);
      break;
    case "taller":
      renderTaller(cursor, resource.contenido, metadata);
      break;
    case "rubrica":
      renderRubrica(cursor, resource.contenido, metadata);
      break;
    case "dua":
      renderDua(cursor, resource.contenido, metadata);
      break;
  }

  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Asistente Pedagógico · Página ${i} de ${pageCount}`,
      pageWidth - 15,
      pageHeight - 8,
      { align: "right" },
    );
  }

  return new Uint8Array(doc.output("arraybuffer"));
}
