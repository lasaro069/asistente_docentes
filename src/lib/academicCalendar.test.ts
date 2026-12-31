import { describe, expect, it } from "vitest";
import {
  checkDateInRecess,
  createDefaultCalendarConfig,
  getEasterSunday,
  getOctoberRecess,
  getSemanaSantaRecess,
  projectAcademicCalendar,
} from "./academicCalendar";

describe("academicCalendar", () => {
  it("calcula Pascua y Semana Santa correctamente para 2026 y 2027", () => {
    expect(getEasterSunday(2026)).toBe("2026-04-05");
    expect(getSemanaSantaRecess(2026)).toMatchObject({
      startDate: "2026-03-30",
      endDate: "2026-04-03",
      weeks: 1,
    });

    expect(getEasterSunday(2027)).toBe("2027-03-28");
    expect(getSemanaSantaRecess(2027)).toMatchObject({
      startDate: "2027-03-22",
      endDate: "2027-03-26",
      weeks: 1,
    });
  });

  it("calcula el receso de octubre según Decreto 1373 para 2026 y 2027", () => {
    expect(getOctoberRecess(2026)).toMatchObject({
      startDate: "2026-10-05",
      endDate: "2026-10-09",
      weeks: 1,
    });

    expect(getOctoberRecess(2027)).toMatchObject({
      startDate: "2027-10-11",
      endDate: "2027-10-15",
      weeks: 1,
    });
  });

  it("proyecta exactamente 40 semanas lectivas y 4 periodos descontando 5 semanas con mitad de año de 3 semanas", () => {
    const config = createDefaultCalendarConfig(2026, 3, 5);
    const projected = projectAcademicCalendar(config);

    expect(projected.summary.totalInstructionalWeeks).toBe(40);
    expect(projected.summary.totalRecessWeeks).toBe(5);
    expect(projected.summary.totalCalendarWeeks).toBe(45);
    expect(projected.summary.totalHours).toBe(200);
    expect(projected.periods).toHaveLength(4);
    for (const period of projected.periods) {
      expect(period.instructionalWeeks).toBe(10);
      expect(period.totalHours).toBe(50);
    }
  });

  it("proyecta 44 semanas calendario cuando las vacaciones de mitad de año son de 2 semanas", () => {
    const config = createDefaultCalendarConfig(2026, 2, 5);
    const projected = projectAcademicCalendar(config);

    expect(projected.summary.totalInstructionalWeeks).toBe(40);
    expect(projected.summary.totalRecessWeeks).toBe(4);
    expect(projected.summary.totalCalendarWeeks).toBe(44);
  });

  it("descuenta la semana de receso en octubre y detecta fechas dentro de vacaciones", () => {
    const config = createDefaultCalendarConfig(2026, 3, 5);
    const projected = projectAcademicCalendar(config);

    const october = projected.months.find((m) => m.monthNumber === 10);
    expect(october).toBeDefined();
    expect(october?.recessWeeks).toBe(1);
    expect(october?.instructionalWeeks).toBeLessThanOrEqual(3);
    expect(october?.recessLabels).toContain("Receso de octubre");

    expect(checkDateInRecess("2026-10-07", config)?.kind).toBe("receso_octubre");
    expect(checkDateInRecess("2026-04-01", config)?.kind).toBe("semana_santa");
    expect(checkDateInRecess("2026-02-10", config)).toBeNull();
  });
});
