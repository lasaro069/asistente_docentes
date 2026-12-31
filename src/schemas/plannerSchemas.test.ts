import { describe, expect, it } from "vitest";
import { createDefaultCalendarConfig } from "@/lib/academicCalendar";
import {
  academicCalendarConfigSchema,
  isPlannerResourceType,
  PLANNER_SCOPES,
  planeadorAnualSchema,
  planeadorDiarioSchema,
  planeadorMensualSchema,
  planeadorSemanalSchema,
  plannerFormStateSchema,
  plannerGenerateRequestSchema,
  plannerResourceTypeToScope,
  scopeToPlannerResourceType,
} from "./plannerSchemas";

describe("plannerSchemas", () => {
  it("incluye los cuatro tipos de planeador", () => {
    expect(PLANNER_SCOPES).toEqual(["diario", "semanal", "mensual", "anual"]);
  });

  it("valida configuración de calendario con mitad de año de 2 o 3 semanas y rechaza 4 semanas", () => {
    const validConfig = createDefaultCalendarConfig(2026, 3, 5);
    expect(academicCalendarConfigSchema.safeParse(validConfig).success).toBe(true);

    const twoWeeksConfig = createDefaultCalendarConfig(2026, 2, 5);
    expect(academicCalendarConfigSchema.safeParse(twoWeeksConfig).success).toBe(true);

    const invalidConfig = {
      ...validConfig,
      recesses: {
        ...validConfig.recesses,
        mitadAnio: {
          ...validConfig.recesses.mitadAnio,
          weeks: 4,
        },
      },
    };
    expect(academicCalendarConfigSchema.safeParse(invalidConfig).success).toBe(false);
  });

  it("valida el estado completo del formulario de planeador", () => {
    const calendarConfig = createDefaultCalendarConfig(2026, 3, 5);
    const valid = plannerFormStateSchema.safeParse({
      grado: 1,
      area: "Lenguaje",
      scope: "mensual",
      selectedMonth: "2026-10",
      selectedWeekNumber: 6,
      selectedDate: "2026-02-24",
      duracionMinutos: 60,
      calendarConfig,
      materialReciclable: true,
      incluirAdaptacionDUA: true,
    });
    expect(valid.success).toBe(true);

    const invalidGrade = plannerFormStateSchema.safeParse({
      grado: 6,
      area: "Lenguaje",
      scope: "anual",
      selectedMonth: "2026-02",
      selectedWeekNumber: 1,
      selectedDate: "2026-02-02",
      calendarConfig,
    });
    expect(invalidGrade.success).toBe(false);
  });

  it("mapea correctamente entre scope y PlannerResourceType", () => {
    expect(scopeToPlannerResourceType("diario")).toBe("planeador_diario");
    expect(scopeToPlannerResourceType("anual")).toBe("planeador_anual");
    expect(plannerResourceTypeToScope("planeador_mensual")).toBe("mensual");
    expect(isPlannerResourceType("planeador_semanal")).toBe(true);
    expect(isPlannerResourceType("planeacion")).toBe(false);
  });

  it("valida plannerGenerateRequestSchema y los 4 esquemas de salida", () => {
    const calendarConfig = createDefaultCalendarConfig(2026, 3, 5);
    expect(
      plannerGenerateRequestSchema.safeParse({
        grado: 3,
        area: "Matemáticas",
        scope: "anual",
        selectedMonth: "2026-10",
        selectedWeekNumber: 6,
        selectedDate: "2026-02-24",
        calendarConfig,
        temaEnfoque: "Fracciones",
      }).success,
    ).toBe(true);

    expect(
      plannerGenerateRequestSchema.safeParse({
        grado: 0,
        area: "El juego",
        scope: "diario",
        selectedMonth: "2026-02",
        selectedWeekNumber: 4,
        selectedDate: "2026-02-24",
        calendarConfig,
        temaEnfoque: "Exploración sensorial",
      }).success,
    ).toBe(true);

    const calendario = {
      academicYear: 2026,
      weeklyHours: 5,
      totalInstructionalWeeks: 40,
      totalRecessWeeks: 5,
      dateRangeLabel: "19 ene – 27 nov",
      recessSummary: ["Semana Santa (1 sem.)"],
      scopeLabel: "Año lectivo 2026",
    };

    const dua = {
      representacion: ["Visual"],
      accionExpresion: ["Oral"],
      motivacionParticipacion: ["Juego"],
      ajustesPIAR: ["Apoyo"],
    };

    const act = {
      titulo: "Actividad",
      descripcion: "Descripción",
      duracionMinutos: 15,
      materiales: ["Cartón"],
    };

    expect(
      planeadorDiarioSchema.safeParse({
        titulo: "Diario",
        grado: 3,
        area: "Matemáticas",
        fecha: "2026-02-24",
        semanaLectiva: 6,
        periodo: 1,
        duracionMinutos: 60,
        tema: "Fracciones",
        matrizArticulacionMEN: {
          ebc: "EBC",
          dba: "DBA",
          evidenciaDba: "Evidencia",
          mallaDidactica: "Malla",
        },
        planeacion: {
          titulo: "Fracciones",
          area: "Matemáticas",
          grado: 3,
          tema: "Fracciones",
          duracionMinutos: 60,
          dba: ["DBA"],
          estandarBasico: "EBC",
          objetivoAprendizaje: "Objetivo",
          competencias: ["Comp"],
          fases: {
            exploracion: act,
            estructuracion: act,
            practica: act,
            transferencia: act,
            valoracion: act,
          },
          materialesBajoCosto: ["Tapas"],
          adaptacionesDUA: dua,
          evidenciasAprendizaje: ["Evidencia"],
        },
        rubricaSIEE: {
          titulo: "Rúbrica",
          grado: 3,
          area: "Matemáticas",
          criterios: [
            {
              criterio: "C1",
              superior: "S",
              alto: "A",
              basico: "B",
              bajo: "Bj",
            },
          ],
        },
        calendario,
      }).success,
    ).toBe(true);

    expect(
      planeadorSemanalSchema.safeParse({
        titulo: "Semanal",
        grado: 3,
        area: "Matemáticas",
        numeroSemanaLectiva: 6,
        periodo: 1,
        rangoFechas: "23 feb – 27 feb",
        horasSemanales: 5,
        unidad: "Fracciones",
        metaSemanal: "Meta",
        factoresEbc: ["Numérico"],
        dba: ["DBA"],
        sesiones: [
          {
            diaNumero: 1,
            diaNombre: "Lunes",
            focoMalla: "Concreto",
            tema: "Medios",
            actividadCentral: "Doblar papel",
            evidenciaDiaria: "Dibuja medios",
          },
        ],
        materialesBajoCosto: ["Papel"],
        adaptacionesDUA: dua,
        evaluacionFormativaSemanal: "Lista de chequeo",
        calendario,
      }).success,
    ).toBe(true);

    expect(
      planeadorMensualSchema.safeParse({
        titulo: "Mensual",
        grado: 3,
        area: "Matemáticas",
        mesClave: "2026-10",
        mesNombre: "Octubre 2026",
        semanasLectivasMes: 3,
        horasMes: 15,
        recesosDescontados: ["Receso de octubre"],
        propositoMensual: "Propósito",
        factoresEbc: ["Numérico"],
        dba: ["DBA"],
        semanas: [
          {
            numeroSemanaLectiva: 32,
            periodo: 4,
            rangoFechas: "12 oct – 16 oct",
            unidadTema: "Fracciones",
            enfasisMalla: "Representación",
            actividadesClave: ["Act 1"],
            evidenciaSemanal: "Evidencia",
          },
        ],
        materialesBajoCosto: ["Tapas"],
        adaptacionesDUA: dua,
        productoMensual: "Cartelera",
        calendario,
      }).success,
    ).toBe(true);

    expect(
      planeadorAnualSchema.safeParse({
        titulo: "Anual",
        grado: 3,
        area: "Matemáticas",
        anioLectivo: 2026,
        intensidadHorariaSemanal: 5,
        totalSemanasLectivas: 40,
        totalHorasAnuales: 200,
        marcoNormativo: ["Ley 115"],
        enfoqueAnual: "Enfoque",
        ebcCiclo: [{ factor: "Numérico", enunciadoCiclo: "Enunciado" }],
        dbaAnuales: [{ codigo: "DBA 1", enunciado: "Enunciado", periodos: [1, 2] }],
        periodos: [
          {
            numero: 1,
            semanasLectivas: 10,
            rangoFechas: "19 ene – 27 mar",
            recesosDescontados: [],
            ejeIntegrador: "Eje",
            preguntaOrientadora: "Pregunta",
            factoresEbc: ["Numérico"],
            dbaCodigos: ["DBA 1"],
            enfasisMalla: "Malla",
            unidadesClave: ["Unidad 1"],
            productoPeriodo: "Producto",
            criterioEvaluacionSIEE: "SIEE",
          },
        ],
        estrategiaDUAAnual: "DUA",
        materialesBajoCostoAnuales: ["Tapas"],
        calendario,
      }).success,
    ).toBe(true);
  });
});
