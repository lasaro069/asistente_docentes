import rawLenguajeGrado1 from "@/data/curriculo/lenguaje-grado-1.json";
import type { ProjectedCalendar, ProjectedMonth } from "@/lib/academicCalendar";
import {
  curricularExampleSchema,
  type CurricularExample,
} from "@/schemas/plannerSchemas";

let cachedLenguaje1: CurricularExample | null = null;

export function getLenguajeGrado1Example(): CurricularExample {
  if (!cachedLenguaje1) {
    cachedLenguaje1 = curricularExampleSchema.parse(rawLenguajeGrado1);
  }
  return cachedLenguaje1;
}

export function findCurricularExample(
  grade: number,
  area: string,
): CurricularExample | null {
  if (grade === 1 && area === "Lenguaje") {
    return getLenguajeGrado1Example();
  }
  return null;
}

export interface DbaCoverageItem {
  codigo: string;
  enunciado: string;
  periodos: number[];
}

export interface DbaCoverageSummary {
  totalDba: number;
  coveredDba: number;
  percentage: number;
  byDba: DbaCoverageItem[];
}

export function calculateDbaCoverage(example: CurricularExample): DbaCoverageSummary {
  const byDba = example.dba.map((dba) => {
    const periodos = example.periodos
      .filter((p) => p.dbaCodigos.includes(dba.codigo))
      .map((p) => p.numero);
    return {
      codigo: dba.codigo,
      enunciado: dba.enunciado,
      periodos,
    };
  });

  const coveredDba = byDba.filter((item) => item.periodos.length > 0).length;
  const totalDba = byDba.length;
  const percentage = totalDba > 0 ? Math.round((coveredDba / totalDba) * 100) : 0;

  return {
    totalDba,
    coveredDba,
    percentage,
    byDba,
  };
}

export interface ProjectedMonthWithUnits {
  month: ProjectedMonth;
  units: CurricularExample["unidadesMensuales"];
}

export function mapMonthlyUnitsToProjection(
  example: CurricularExample,
  projection: ProjectedCalendar,
): ProjectedMonthWithUnits[] {
  return projection.months.map((month) => {
    const weekSet = new Set(month.instructionalWeekNumbers);
    const units = example.unidadesMensuales.filter((unit) => {
      const [startW, endW] = unit.semanasLectivas;
      for (let w = startW; w <= endW; w += 1) {
        if (weekSet.has(w)) {
          return true;
        }
      }
      return false;
    });
    return { month, units };
  });
}
