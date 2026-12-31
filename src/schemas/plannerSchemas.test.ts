import { describe, expect, it } from "vitest";
import { createDefaultCalendarConfig } from "@/lib/academicCalendar";
import {
  academicCalendarConfigSchema,
  PLANNER_SCOPES,
  plannerFormStateSchema,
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
});
