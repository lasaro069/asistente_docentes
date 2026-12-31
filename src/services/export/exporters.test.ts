import { describe, expect, it } from "vitest";
import type { GenerateResponse } from "@/schemas/pedagogicalSchemas";
import { generateDocxBuffer } from "./docxExporter";
import { buildExportFilename } from "./exportMetadata";
import { generatePdfBytes } from "./pdfExporter";

const DUA_SAMPLE = {
  representacion: ["Imágenes grandes y pictogramas"],
  accionExpresion: ["Expresión oral o dibujo"],
  motivacionParticipacion: ["Trabajo cooperativo"],
  ajustesPIAR: ["Apoyo visual paso a paso"],
};

const ACTIVIDAD_SAMPLE = {
  titulo: "Actividad central",
  descripcion: "Construcción con material reciclable",
  duracionMinutos: 15,
  materiales: ["Tapas de botellas", "Cartón"],
};

const SAMPLES: GenerateResponse[] = [
  {
    tipoRecurso: "planeacion",
    contenido: {
      titulo: "Fracciones divertidas",
      area: "Matemáticas",
      grado: 3,
      tema: "Fracciones",
      duracionMinutos: 60,
      dba: ["Interpreta fracciones sencillas"],
      estandarBasico: "Pensamiento numérico",
      objetivoAprendizaje: "Identificar medios y cuartos",
      competencias: ["Razonamiento lógico"],
      fases: {
        exploracion: ACTIVIDAD_SAMPLE,
        estructuracion: ACTIVIDAD_SAMPLE,
        practica: ACTIVIDAD_SAMPLE,
        transferencia: ACTIVIDAD_SAMPLE,
        valoracion: ACTIVIDAD_SAMPLE,
      },
      materialesBajoCosto: ["Cartón reciclado"],
      adaptacionesDUA: DUA_SAMPLE,
      evidenciasAprendizaje: ["Resuelve ejercicios"],
    },
  },
  {
    tipoRecurso: "taller",
    contenido: {
      titulo: "Taller de fracciones",
      grado: 3,
      area: "Matemáticas",
      instrucciones: "Responde con lápiz.",
      secciones: [
        {
          titulo: "Exploración",
          actividades: [{ enunciado: "Divide el círculo en 4 partes", tipo: "Práctica" }],
        },
      ],
      materialesBajoCosto: ["Tijeras y papel"],
      adaptacionesDUA: DUA_SAMPLE,
    },
  },
  {
    tipoRecurso: "rubrica",
    contenido: {
      titulo: "Rúbrica de fracciones",
      grado: 3,
      area: "Matemáticas",
      criterios: [
        {
          criterio: "Identificación",
          superior: "Identifica con precisión",
          alto: "Identifica casi siempre",
          basico: "Identifica con apoyo",
          bajo: "Presenta dificultad",
        },
      ],
    },
  },
  {
    tipoRecurso: "dua",
    contenido: {
      titulo: "Guía DUA de fracciones",
      grado: 3,
      area: "Matemáticas",
      adaptaciones: DUA_SAMPLE,
      actividadesBajoCosto: [ACTIVIDAD_SAMPLE],
    },
  },
];

const METADATA = {
  teacherName: "Profe Luis",
  institution: "I.E. Rural Central",
  grade: 3,
  area: "Matemáticas",
  topic: "Fracciones en la vida diaria",
};

describe("exportadores PDF y DOCX", () => {
  it("genera nombres de archivo sanitizados", () => {
    expect(buildExportFilename("planeacion", 3, "Las vocales y sílabas!", "pdf")).toBe(
      "planeacion-grado-3-las-vocales-y-silabas.pdf",
    );
  });

  it.each(SAMPLES)("genera DOCX y PDF válidos para $tipoRecurso", async (resource) => {
    const docx = await generateDocxBuffer(resource, METADATA);
    expect(docx.byteLength).toBeGreaterThan(500);
    expect(docx.subarray(0, 2).toString("ascii")).toBe("PK");

    const pdf = generatePdfBytes(resource, METADATA);
    expect(pdf.byteLength).toBeGreaterThan(500);
    expect(Buffer.from(pdf.subarray(0, 4)).toString("ascii")).toBe("%PDF");
  });
});
