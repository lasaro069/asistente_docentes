import { describe, expect, it } from "vitest";
import {
  formatGradeLabel,
  formatGradeShortLabel,
  formatGradeSlug,
  isPreschoolGrade,
} from "./grades";

describe("grades helpers", () => {
  it("identifica correctamente grados de preescolar y primaria", () => {
    expect(isPreschoolGrade(-2)).toBe(true);
    expect(isPreschoolGrade(-1)).toBe(true);
    expect(isPreschoolGrade(0)).toBe(true);
    expect(isPreschoolGrade(1)).toBe(false);
    expect(isPreschoolGrade(5)).toBe(false);
  });

  it("formatea etiquetas largas, cortas y slugs", () => {
    expect(formatGradeLabel(-2)).toBe("Prejardín");
    expect(formatGradeLabel(-1)).toBe("Jardín");
    expect(formatGradeLabel(0)).toBe("Transición");
    expect(formatGradeLabel(3)).toBe("3.° de primaria");

    expect(formatGradeShortLabel(0)).toBe("Transición");
    expect(formatGradeShortLabel(1)).toBe("1.°");

    expect(formatGradeSlug(-2)).toBe("prejardin");
    expect(formatGradeSlug(-1)).toBe("jardin");
    expect(formatGradeSlug(0)).toBe("transicion");
    expect(formatGradeSlug(3)).toBe("grado-3");
  });
});
