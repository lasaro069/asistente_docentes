import { describe, expect, it } from "vitest";
import {
  createDefaultCalendarConfig,
  projectAcademicCalendar,
} from "@/lib/academicCalendar";
import {
  calculateDbaCoverage,
  findCurricularExample,
  getLenguajeGrado1Example,
  mapMonthlyUnitsToProjection,
} from "./curriculoCatalog";

describe("curriculoCatalog", () => {
  it("carga y valida el ejemplo guía de Lenguaje Grado 1.°", () => {
    const example = getLenguajeGrado1Example();
    expect(example.metadata.grado).toBe(1);
    expect(example.metadata.area).toBe("Lenguaje");
    expect(example.dba).toHaveLength(8);
    expect(example.ebc).toHaveLength(5);
    expect(example.periodos).toHaveLength(4);
    expect(example.unidadesMensuales).toHaveLength(10);
    expect(example.semanaModelo.sesiones).toHaveLength(5);

    const fases = example.sesionDiariaModelo.planeacion.fases;
    const totalMinutes =
      fases.exploracion.duracionMinutos +
      fases.estructuracion.duracionMinutos +
      fases.practica.duracionMinutos +
      fases.transferencia.duracionMinutos +
      fases.valoracion.duracionMinutos;
    expect(totalMinutes).toBe(60);
  });

  it("calcula cobertura 100% de los 8 DBA V.2", () => {
    const example = getLenguajeGrado1Example();
    const coverage = calculateDbaCoverage(example);
    expect(coverage.totalDba).toBe(8);
    expect(coverage.coveredDba).toBe(8);
    expect(coverage.percentage).toBe(100);
  });

  it("retorna null para grados o áreas sin ejemplo guía", () => {
    expect(findCurricularExample(1, "Lenguaje")).not.toBeNull();
    expect(findCurricularExample(3, "Matemáticas")).toBeNull();
  });

  it("enlaza las unidades mensuales con los meses proyectados y conserva recesos", () => {
    const example = getLenguajeGrado1Example();
    const projection = projectAcademicCalendar(createDefaultCalendarConfig(2026, 3, 5));
    const mapped = mapMonthlyUnitsToProjection(example, projection);

    expect(mapped.length).toBeGreaterThanOrEqual(10);
    const octoberEntry = mapped.find((item) => item.month.monthNumber === 10);
    expect(octoberEntry).toBeDefined();
    expect(octoberEntry?.month.recessWeeks).toBe(1);
    expect(octoberEntry?.units.length).toBeGreaterThan(0);
  });
});
