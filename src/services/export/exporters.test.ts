import { unzipSync, strFromU8 } from "fflate";
import { describe, expect, it } from "vitest";
import type { AnyResource } from "@/schemas/allResources";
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

const CALENDARIO_SAMPLE = {
  academicYear: 2026,
  weeklyHours: 5,
  totalInstructionalWeeks: 40,
  totalRecessWeeks: 5,
  dateRangeLabel: "19 ene – 27 nov",
  recessSummary: ["Semana Santa (1 sem.)", "Mitad de año (3 sem.)"],
  scopeLabel: "Proyección 2026",
};

const SAMPLES: AnyResource[] = [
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
  {
    tipoRecurso: "planeador_diario",
    contenido: {
      titulo: "Planeador Diario de Fracciones",
      grado: 3,
      area: "Matemáticas",
      fecha: "2026-02-24",
      semanaLectiva: 6,
      periodo: 1,
      duracionMinutos: 60,
      tema: "Fracciones",
      matrizArticulacionMEN: {
        ebc: "Pensamiento numérico",
        dba: "Interpreta fracciones",
        evidenciaDba: "Representa medios",
        mallaDidactica: "Concreto a simbólico",
      },
      planeacion: {
        titulo: "Fracciones",
        area: "Matemáticas",
        grado: 3,
        tema: "Fracciones",
        duracionMinutos: 60,
        dba: ["Interpreta fracciones"],
        estandarBasico: "Pensamiento numérico",
        objetivoAprendizaje: "Identificar medios",
        competencias: ["Razonamiento"],
        fases: {
          exploracion: ACTIVIDAD_SAMPLE,
          estructuracion: ACTIVIDAD_SAMPLE,
          practica: ACTIVIDAD_SAMPLE,
          transferencia: ACTIVIDAD_SAMPLE,
          valoracion: ACTIVIDAD_SAMPLE,
        },
        materialesBajoCosto: ["Cartón"],
        adaptacionesDUA: DUA_SAMPLE,
        evidenciasAprendizaje: ["Resuelve guía"],
      },
      rubricaSIEE: {
        titulo: "Rúbrica SIEE",
        grado: 3,
        area: "Matemáticas",
        criterios: [
          {
            criterio: "Comprensión",
            superior: "Excelente",
            alto: "Sobresaliente",
            basico: "Aceptable",
            bajo: "Requiere apoyo",
          },
        ],
      },
      calendario: CALENDARIO_SAMPLE,
    },
  },
  {
    tipoRecurso: "planeador_semanal",
    contenido: {
      titulo: "Planeador Semanal",
      grado: 3,
      area: "Matemáticas",
      numeroSemanaLectiva: 6,
      periodo: 1,
      rangoFechas: "23 feb – 27 feb",
      horasSemanales: 5,
      unidad: "Fracciones",
      metaSemanal: "Comprender fracciones simples",
      factoresEbc: ["Pensamiento numérico"],
      dba: ["DBA 1"],
      sesiones: [
        {
          diaNumero: 1,
          diaNombre: "Lunes",
          focoMalla: "Concreto",
          tema: "Medios",
          actividadCentral: "Doblar papel",
          evidenciaDiaria: "Representa medios",
        },
      ],
      materialesBajoCosto: ["Papel"],
      adaptacionesDUA: DUA_SAMPLE,
      evaluacionFormativaSemanal: "Lista de chequeo",
      calendario: CALENDARIO_SAMPLE,
    },
  },
  {
    tipoRecurso: "planeador_mensual",
    contenido: {
      titulo: "Planeador Mensual",
      grado: 3,
      area: "Matemáticas",
      mesClave: "2026-10",
      mesNombre: "Octubre 2026",
      semanasLectivasMes: 3,
      horasMes: 15,
      recesosDescontados: ["Receso de octubre"],
      propositoMensual: "Consolidar fracciones",
      factoresEbc: ["Pensamiento numérico"],
      dba: ["DBA 1"],
      semanas: [
        {
          numeroSemanaLectiva: 32,
          periodo: 4,
          rangoFechas: "12 oct – 16 oct",
          unidadTema: "Fracciones",
          enfasisMalla: "Pictórico",
          actividadesClave: ["Taller práctico"],
          evidenciaSemanal: "Resuelve problemas",
        },
      ],
      materialesBajoCosto: ["Tapas"],
      adaptacionesDUA: DUA_SAMPLE,
      productoMensual: "Álbum de fracciones",
      calendario: CALENDARIO_SAMPLE,
    },
  },
  {
    tipoRecurso: "planeador_anual",
    contenido: {
      titulo: "Planeador Anual 2026",
      grado: 3,
      area: "Matemáticas",
      anioLectivo: 2026,
      intensidadHorariaSemanal: 5,
      totalSemanasLectivas: 40,
      totalHorasAnuales: 200,
      marcoNormativo: ["Ley 115 de 1994"],
      enfoqueAnual: "Resolución de problemas",
      ebcCiclo: [{ factor: "Numérico", enunciadoCiclo: "Resuelve problemas aditivos" }],
      dbaAnuales: [{ codigo: "DBA 1", enunciado: "Usa fracciones", periodos: [1, 2] }],
      periodos: [
        {
          numero: 1,
          semanasLectivas: 10,
          rangoFechas: "19 ene – 27 mar",
          recesosDescontados: [],
          ejeIntegrador: "Números en contexto",
          preguntaOrientadora: "¿Cómo contamos?",
          factoresEbc: ["Numérico"],
          dbaCodigos: ["DBA 1"],
          enfasisMalla: "Concreto a simbólico",
          unidadesClave: ["Unidad 1"],
          productoPeriodo: "Cartilla",
          criterioEvaluacionSIEE: "Rúbrica SIEE",
        },
      ],
      estrategiaDUAAnual: "Múltiples formas de representación",
      materialesBajoCostoAnuales: ["Tapas plásticas"],
      calendario: CALENDARIO_SAMPLE,
    },
  },
  {
    tipoRecurso: "seguimiento",
    contenido: {
      titulo: "Seguimiento en Transición",
      grado: 0,
      area: "El juego",
      propositoEducacionInicial: "Comunicación y disfrute de experiencias",
      actividadRectora: "El juego",
      indicadoresDesarrollo: [
        {
          dimension: "Comunicativa",
          aspectoObservar: "Expresión oral",
          enProceso: "Nombra objetos conocidos",
          consolidado: "Relata experiencias cotidianas",
          evidenciaObservacion: "Comparte su dibujo en asamblea",
        },
      ],
      guiaRegistroAnecdotico: ["Registrar interacciones en juego libre"],
      recomendacionesFamilias: ["Conversar sobre sus juegos diarios"],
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
    expect(buildExportFilename("seguimiento", 0, "Juego simbólico", "docx")).toBe(
      "seguimiento-transicion-juego-simbolico.docx",
    );
  });

  it.each(SAMPLES)("genera DOCX y PDF válidos para $tipoRecurso", async (resource) => {
    const docx = await generateDocxBuffer(resource, METADATA);
    expect(docx.byteLength).toBeGreaterThan(500);
    expect(docx.subarray(0, 2).toString("ascii")).toBe("PK");

    const xml = strFromU8(unzipSync(docx)["word/document.xml"]);
    const section = {
      planeacion: "Identificar medios y cuartos",
      taller: "Divide el círculo",
      rubrica: "Identificación",
      dua: "Apoyo visual",
      planeador_diario: "Identificar medios",
      planeador_semanal: "Doblar papel",
      planeador_mensual: "Álbum de fracciones",
      planeador_anual: "Cartilla",
      seguimiento: "Nombra objetos",
    }[resource.tipoRecurso];
    const pdf = generatePdfBytes(resource, METADATA);
    const stream = Buffer.from(pdf).toString("latin1");
    for (const text of [resource.contenido.titulo, METADATA.teacherName, section]) {
      expect(xml).toContain(text);
      expect(stream.includes(text), text).toBe(true);
    }
    if (resource.tipoRecurso === "rubrica") expect(xml).toContain("<w:tbl>");
    expect(pdf.byteLength).toBeGreaterThan(500);
    expect(Buffer.from(pdf.subarray(0, 4)).toString("ascii")).toBe("%PDF");
  });

  it("conserva la última actividad de un taller de varias páginas", async () => {
    const sample = SAMPLES.find((row) => row.tipoRecurso === "taller")!;
    const taller = {
      ...sample,
      contenido: {
        ...sample.contenido,
        secciones: Array.from({ length: 60 }, (_, i) => ({
          titulo: "Bloque " + (i + 1),
          actividades: [{ enunciado: "Ejercicio número " + (i + 1), tipo: "Práctica" }],
        })),
      },
    };
    const pdf = Buffer.from(generatePdfBytes(taller, METADATA)).toString("latin1");
    expect(pdf.match(/\/Type \/Page\b/g)!.length).toBeGreaterThan(1);
    expect(pdf).toContain("Ejercicio número 60");
    const docx = await generateDocxBuffer(taller, METADATA);
    expect(strFromU8(unzipSync(docx)["word/document.xml"])).toContain("Ejercicio número 60");
  });
});
