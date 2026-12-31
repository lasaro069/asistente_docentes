export const MIN_GRADE = -2;
export const MAX_GRADE = 5;

export const PRESCHOOL_GRADES = [-2, -1, 0] as const;
export const PRIMARY_GRADES = [1, 2, 3, 4, 5] as const;
export const ALL_GRADES = [-2, -1, 0, 1, 2, 3, 4, 5] as const;

export type GradeLevel = "preescolar" | "primaria";

export interface GradeOption {
  value: number;
  label: string;
  shortLabel: string;
  level: GradeLevel;
}

export const GRADE_OPTIONS: readonly GradeOption[] = [
  { value: -2, label: "Prejardín", shortLabel: "Prejardín", level: "preescolar" },
  { value: -1, label: "Jardín", shortLabel: "Jardín", level: "preescolar" },
  { value: 0, label: "Transición", shortLabel: "Transición", level: "preescolar" },
  { value: 1, label: "1.° de primaria", shortLabel: "1.°", level: "primaria" },
  { value: 2, label: "2.° de primaria", shortLabel: "2.°", level: "primaria" },
  { value: 3, label: "3.° de primaria", shortLabel: "3.°", level: "primaria" },
  { value: 4, label: "4.° de primaria", shortLabel: "4.°", level: "primaria" },
  { value: 5, label: "5.° de primaria", shortLabel: "5.°", level: "primaria" },
] as const;

export const PRESCHOOL_AREAS = [
  "Experiencia integrada (Actividades rectoras)",
  "El juego",
  "El arte",
  "La literatura",
  "La exploración del medio",
  "Desarrollo socioemocional y ciudadanía",
] as const;

export function isPreschoolGrade(grade: number): boolean {
  return grade <= 0;
}

export function formatGradeLabel(grade: number): string {
  const found = GRADE_OPTIONS.find((item) => item.value === grade);
  if (found) return found.label;
  return grade <= 0 ? "Preescolar" : `${grade}.° de primaria`;
}

export function formatGradeShortLabel(grade: number): string {
  const found = GRADE_OPTIONS.find((item) => item.value === grade);
  if (found) return found.shortLabel;
  return grade <= 0 ? "Preescolar" : `${grade}.°`;
}

export function formatGradeSlug(grade: number): string {
  if (grade === -2) return "prejardin";
  if (grade === -1) return "jardin";
  if (grade === 0) return "transicion";
  return `grado-${grade}`;
}
