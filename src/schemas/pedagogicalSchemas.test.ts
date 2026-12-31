import { describe, expect, it } from "vitest";
import {
  AREAS,
  generateRequestSchema,
  outputSchemas,
  profileUpdateSchema,
  resourceListQuerySchema,
} from "./pedagogicalSchemas";

describe("pedagogicalSchemas", () => {
  it("mantiene las áreas con codificación UTF-8 correcta", () => {
    expect(AREAS).toContain("Matemáticas");
    expect(AREAS).toContain("Inglés");
    expect(AREAS).toContain("Educación Artística");
    expect(AREAS).toContain("Educación Física");
    expect(AREAS).toContain("Ética y Valores");
  });

  it("valida rangos de grado (-2 a 5, incluyendo Preescolar) y duración en generateRequestSchema", () => {
    const valid = generateRequestSchema.safeParse({
      tipoRecurso: "taller",
      grado: 3,
      area: "Matemáticas",
      tema: "Fracciones",
      duracionMinutos: 60,
    });
    expect(valid.success).toBe(true);

    expect(
      generateRequestSchema.safeParse({
        tipoRecurso: "seguimiento",
        grado: 0,
        area: "El juego",
        tema: "Juego simbólico de roles",
      }).success,
    ).toBe(true);

    expect(
      generateRequestSchema.safeParse({
        tipoRecurso: "taller",
        grado: -2,
        area: "El arte",
        tema: "Pintura dactilar con pigmentos naturales",
      }).success,
    ).toBe(true);

    expect(
      generateRequestSchema.safeParse({
        grado: 6,
        area: "Matemáticas",
        tema: "Fracciones",
      }).success,
    ).toBe(false);

    expect(
      generateRequestSchema.safeParse({
        grado: -3,
        area: "El juego",
        tema: "Rondas",
      }).success,
    ).toBe(false);
  });

  it("valida los 4 esquemas de salida", () => {
    const dua = {
      representacion: ["Tarjetas visuales"],
      accionExpresion: ["Dibujo o explicación oral"],
      motivacionParticipacion: ["Trabajo en parejas"],
      ajustesPIAR: ["Tiempo adicional"],
    };

    const actividad = {
      titulo: "Inicio",
      descripcion: "Actividad guiada",
      duracionMinutos: 15,
      materiales: ["Tapas plásticas"],
    };

    expect(
      outputSchemas.planeacion.safeParse({
        titulo: "Fracciones",
        area: "Matemáticas",
        grado: 3,
        tema: "Fracciones",
        duracionMinutos: 60,
        dba: ["Interpreta fracciones"],
        estandarBasico: "Pensamiento numérico",
        objetivoAprendizaje: "Comprender fracciones",
        competencias: ["Razonamiento"],
        fases: {
          exploracion: actividad,
          estructuracion: actividad,
          practica: actividad,
          transferencia: actividad,
          valoracion: actividad,
        },
        materialesBajoCosto: ["Cartón"],
        adaptacionesDUA: dua,
        evidenciasAprendizaje: ["Resuelve problemas"],
      }).success,
    ).toBe(true);

    expect(
      outputSchemas.taller.safeParse({
        titulo: "Taller de fracciones",
        grado: 3,
        area: "Matemáticas",
        instrucciones: "Lee con atención.",
        secciones: [
          {
            titulo: "Parte 1",
            actividades: [{ enunciado: "Colorea la mitad", tipo: "Práctica" }],
          },
        ],
        materialesBajoCosto: ["Lápices"],
        adaptacionesDUA: dua,
      }).success,
    ).toBe(true);

    expect(
      outputSchemas.rubrica.safeParse({
        titulo: "Rúbrica",
        grado: 3,
        area: "Matemáticas",
        criterios: [
          {
            criterio: "Comprensión",
            superior: "Excelente",
            alto: "Bueno",
            basico: "Aceptable",
            bajo: "Requiere apoyo",
          },
        ],
      }).success,
    ).toBe(true);

    expect(
      outputSchemas.dua.safeParse({
        titulo: "Guía DUA",
        grado: 3,
        area: "Matemáticas",
        adaptaciones: dua,
        actividadesBajoCosto: [actividad],
      }).success,
    ).toBe(true);

    expect(
      outputSchemas.seguimiento.safeParse({
        titulo: "Seguimiento al juego simbólico",
        grado: 0,
        area: "El juego",
        propositoEducacionInicial: "Construir identidad en relación con los otros",
        actividadRectora: "El juego",
        indicadoresDesarrollo: [
          {
            dimension: "Socioafectiva",
            aspectoObservar: "Interacción y turnos",
            enProceso: "Participa con acompañamiento del adulto",
            consolidado: "Propone acuerdos y respeta turnos",
            evidenciaObservacion: "Comparte materiales en el rincón de roles",
          },
        ],
        guiaRegistroAnecdotico: ["Anotar expresiones orales espontáneas"],
        recomendacionesFamilias: ["Jugar en casa a representar oficios"],
      }).success,
    ).toBe(true);
  });

  it("valida filtros de consulta y perfil docente", () => {
    const query = resourceListQuerySchema.parse({ grado: "4", page: "2" });
    expect(query.grado).toBe(4);
    expect(query.page).toBe(2);
    expect(query.pageSize).toBe(12);

    expect(
      profileUpdateSchema.safeParse({
        full_name: "Ana María Pérez",
        institution: "I.E. La Esperanza",
        default_grade: 2,
      }).success,
    ).toBe(true);
  });
});
