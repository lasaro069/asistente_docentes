import { describe, expect, it } from "vitest";
import { createDefaultCalendarConfig, addDays } from "@/lib/academicCalendar";
import { ALL_GRADES } from "@/lib/grades";
import { generateRequestSchema, gradeSchema } from "./pedagogicalSchemas";
import { academicCalendarConfigSchema, plannerGenerateRequestSchema } from "./plannerSchemas";

describe("AD-04 a AD-06", () => {
  it.each([null, "", " ", true, false, [], 1.5, -3, 6])("rechaza grado %j", (value) => {
    expect(gradeSchema.safeParse(value).success).toBe(false);
  });

  it.each(ALL_GRADES)("aplica las opciones del nivel %i", (grado) => {
    const area = grado <= 0 ? "El juego" : "Lenguaje";
    const input = { grado, area, tema: "Colores" };
    expect(gradeSchema.parse(String(grado))).toBe(grado);
    for (const tipoRecurso of ["planeacion", "dua", "taller", "seguimiento", "rubrica"]) {
      const valid = tipoRecurso === "rubrica" ? grado > 0 : tipoRecurso !== "seguimiento" || grado <= 0;
      expect(generateRequestSchema.safeParse({ ...input, tipoRecurso }).success).toBe(valid);
    }
    const other = grado <= 0 ? "Lenguaje" : "El juego";
    expect(generateRequestSchema.safeParse({ ...input, area: other }).success).toBe(false);
  });

  it("comprueba mes, fecha real y área del planeador", () => {
    const base = {
      grado: 0, area: "El juego", scope: "diario", selectedMonth: "2028-02",
      selectedWeekNumber: 2, selectedDate: "2028-02-29", calendarConfig: createDefaultCalendarConfig(2028),
    };
    expect(plannerGenerateRequestSchema.safeParse(base).success).toBe(true);
    for (const diff of [{ grado: null }, { area: "Lenguaje" }, { selectedMonth: "2026-13" },
      { selectedDate: "2026-02-29" }]) {
      expect(plannerGenerateRequestSchema.safeParse({ ...base, ...diff }).success).toBe(false);
    }
  });

  it("rechaza fechas imposibles y recesos invertidos antes de proyectar", () => {
    const cfg = createDefaultCalendarConfig(2026);
    expect(academicCalendarConfigSchema.safeParse({ ...cfg, startDate: "2026-02-31" }).success).toBe(false);
    expect(() => addDays("2026-02-31", 0)).toThrow();
    cfg.recesses.octubre.endDate = "2026-01-01";
    expect(academicCalendarConfigSchema.safeParse(cfg).success).toBe(false);
  });
});
