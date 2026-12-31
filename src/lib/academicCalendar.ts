export type RecessKind = "semana_santa" | "mitad_anio" | "receso_octubre";

export interface RecessBlock {
  kind: RecessKind;
  label: string;
  enabled: boolean;
  startDate: string; // YYYY-MM-DD (lunes)
  weeks: number;
  endDate: string; // YYYY-MM-DD (viernes)
}

export interface AcademicCalendarConfig {
  academicYear: number;
  startDate: string; // YYYY-MM-DD
  totalInstructionalWeeks: number;
  periodsCount: number;
  weeklyHours: number;
  recesses: {
    semanaSanta: RecessBlock;
    mitadAnio: RecessBlock;
    octubre: RecessBlock;
  };
}

export interface ProjectedWeek {
  kind: "instructional" | "recess";
  calendarWeekIndex: number;
  instructionalWeekNumber: number | null;
  periodNumber: number;
  year: number;
  monthNumber: number;
  monthName: string;
  startDate: string;
  endDate: string;
  dateRangeLabel: string;
  recessKind?: RecessKind;
  recessLabel?: string;
}

export interface ProjectedPeriod {
  periodNumber: number;
  startDate: string;
  endDate: string;
  dateRangeLabel: string;
  instructionalWeeks: number;
  recessWeeks: number;
  totalHours: number;
  recessLabels: string[];
}

export interface ProjectedMonth {
  key: string;
  year: number;
  monthNumber: number;
  monthName: string;
  instructionalWeeks: number;
  recessWeeks: number;
  totalHours: number;
  instructionalWeekNumbers: number[];
  recessLabels: string[];
  weeks: ProjectedWeek[];
}

export interface ProjectedCalendar {
  config: AcademicCalendarConfig;
  weeks: ProjectedWeek[];
  periods: ProjectedPeriod[];
  months: ProjectedMonth[];
  summary: {
    startDate: string;
    endDate: string;
    totalInstructionalWeeks: number;
    totalRecessWeeks: number;
    totalCalendarWeeks: number;
    totalHours: number;
    activeRecesses: RecessBlock[];
  };
}

const SHORT_MONTHS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
] as const;

const FULL_MONTHS = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;

function parseIsoDateUtc(isoDate: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    throw new Error(`Fecha ISO inválida: ${isoDate}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (formatUtcToIso(date) !== isoDate) throw new Error("La fecha no existe.");
  return date;
}

function formatUtcToIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(isoDate: string, days: number): string {
  const date = parseIsoDateUtc(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return formatUtcToIso(date);
}

/** Normaliza cualquier fecha al lunes de su semana ISO (lunes = 1 .. domingo = 0 -> -6). */
export function getMondayOfWeek(isoDate: string): string {
  const date = parseIsoDateUtc(isoDate);
  const dayOfWeek = date.getUTCDay(); // 0 domingo .. 6 sábado
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  date.setUTCDate(date.getUTCDate() + diffToMonday);
  return formatUtcToIso(date);
}

function getFirstMondayOnOrAfter(isoDate: string): string {
  const date = parseIsoDateUtc(isoDate);
  const dayOfWeek = date.getUTCDay();
  const diff = dayOfWeek === 1 ? 0 : dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
  date.setUTCDate(date.getUTCDate() + diff);
  return formatUtcToIso(date);
}

export function normalizeRecessEndDate(startDate: string, weeks: number): string {
  const monday = getMondayOfWeek(startDate);
  const safeWeeks = Math.max(1, Math.floor(weeks));
  return addDays(monday, safeWeeks * 7 - 3);
}

export function formatSpanishDate(isoDate: string): string {
  const date = parseIsoDateUtc(isoDate);
  const day = date.getUTCDate();
  const monthShort = SHORT_MONTHS[date.getUTCMonth()];
  return `${day} ${monthShort}`;
}

export function formatSpanishDateRange(startIso: string, endIso: string): string {
  return `${formatSpanishDate(startIso)} – ${formatSpanishDate(endIso)}`;
}

/** Algoritmo gregoriano anónimo para calcular el domingo de Pascua en UTC. */
export function getEasterSunday(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function getSemanaSantaRecess(year: number): RecessBlock {
  const easter = getEasterSunday(year);
  const startDate = addDays(easter, -6);
  const endDate = addDays(easter, -2);
  return {
    kind: "semana_santa",
    label: "Semana Santa",
    enabled: true,
    startDate,
    weeks: 1,
    endDate,
  };
}

/**
 * Receso de octubre en Colombia (Decreto 1373 de 2007 / Decreto 1075 de 2015):
 * semana laboral inmediatamente anterior al lunes festivo del 12 de octubre (Ley Emiliani).
 */
export function getOctoberRecess(year: number): RecessBlock {
  const oct12 = `${year}-10-12`;
  const holidayMonday = getFirstMondayOnOrAfter(oct12);
  const startDate = addDays(holidayMonday, -7);
  const endDate = addDays(holidayMonday, -3);
  return {
    kind: "receso_octubre",
    label: "Receso de octubre",
    enabled: true,
    startDate,
    weeks: 1,
    endDate,
  };
}

export function getDefaultMidYearRecess(year: number, weeks: 2 | 3 = 3): RecessBlock {
  const startDate = getFirstMondayOnOrAfter(`${year}-06-15`);
  const endDate = addDays(startDate, weeks * 7 - 3);
  return {
    kind: "mitad_anio",
    label: "Vacaciones de mitad de año",
    enabled: true,
    startDate,
    weeks,
    endDate,
  };
}

export function getDefaultStartDate(year: number): string {
  return getFirstMondayOnOrAfter(`${year}-01-15`);
}

export function createDefaultCalendarConfig(
  year: number,
  midYearWeeks: 2 | 3 = 3,
  weeklyHours = 5,
): AcademicCalendarConfig {
  return {
    academicYear: year,
    startDate: getDefaultStartDate(year),
    totalInstructionalWeeks: 40,
    periodsCount: 4,
    weeklyHours,
    recesses: {
      semanaSanta: getSemanaSantaRecess(year),
      mitadAnio: getDefaultMidYearRecess(year, midYearWeeks),
      octubre: getOctoberRecess(year),
    },
  };
}

function getNormalizedRecessList(config: AcademicCalendarConfig): RecessBlock[] {
  const raw = [
    config.recesses.semanaSanta,
    config.recesses.mitadAnio,
    config.recesses.octubre,
  ];
  return raw
    .filter((block) => block.enabled)
    .map((block) => {
      const monday = getMondayOfWeek(block.startDate);
      const weeks = Math.max(1, Math.floor(block.weeks));
      return {
        ...block,
        startDate: monday,
        weeks,
        endDate: addDays(monday, weeks * 7 - 3),
      };
    });
}

function findRecessForWeek(weekMonday: string, recesses: RecessBlock[]): RecessBlock | null {
  for (const recess of recesses) {
    for (let offset = 0; offset < recess.weeks; offset += 1) {
      if (addDays(recess.startDate, offset * 7) === weekMonday) {
        return recess;
      }
    }
  }
  return null;
}

export function checkDateInRecess(
  isoDate: string,
  config: AcademicCalendarConfig,
): RecessBlock | null {
  const targetMonday = getMondayOfWeek(isoDate);
  const activeRecesses = getNormalizedRecessList(config);
  return findRecessForWeek(targetMonday, activeRecesses);
}

export function projectAcademicCalendar(config: AcademicCalendarConfig): ProjectedCalendar {
  const activeRecesses = getNormalizedRecessList(config);
  const firstMonday = getMondayOfWeek(config.startDate);
  const totalTarget = Math.max(1, config.totalInstructionalWeeks);
  const periodsCount = Math.max(1, config.periodsCount);

  const weeks: ProjectedWeek[] = [];
  let instructionalCount = 0;
  let calendarWeekIndex = 0;
  const maxIterations = 75;

  while (instructionalCount < totalTarget && calendarWeekIndex < maxIterations) {
    const weekStart = addDays(firstMonday, calendarWeekIndex * 7);
    const weekEnd = addDays(weekStart, 4);
    const wednesday = parseIsoDateUtc(addDays(weekStart, 2));
    const year = wednesday.getUTCFullYear();
    const monthNumber = wednesday.getUTCMonth() + 1;
    const monthName = FULL_MONTHS[monthNumber - 1];

    const matchedRecess = findRecessForWeek(weekStart, activeRecesses);
    calendarWeekIndex += 1;

    if (matchedRecess) {
      const periodNumber = Math.min(
        periodsCount,
        Math.max(1, Math.ceil(((instructionalCount + 1) * periodsCount) / totalTarget)),
      );
      weeks.push({
        kind: "recess",
        calendarWeekIndex,
        instructionalWeekNumber: null,
        periodNumber,
        year,
        monthNumber,
        monthName,
        startDate: weekStart,
        endDate: weekEnd,
        dateRangeLabel: formatSpanishDateRange(weekStart, weekEnd),
        recessKind: matchedRecess.kind,
        recessLabel: matchedRecess.label,
      });
      continue;
    }

    instructionalCount += 1;
    const periodNumber = Math.min(
      periodsCount,
      Math.max(1, Math.ceil((instructionalCount * periodsCount) / totalTarget)),
    );

    weeks.push({
      kind: "instructional",
      calendarWeekIndex,
      instructionalWeekNumber: instructionalCount,
      periodNumber,
      year,
      monthNumber,
      monthName,
      startDate: weekStart,
      endDate: weekEnd,
      dateRangeLabel: formatSpanishDateRange(weekStart, weekEnd),
    });
  }

  const periods: ProjectedPeriod[] = [];
  for (let p = 1; p <= periodsCount; p += 1) {
    const periodWeeks = weeks.filter((w) => w.periodNumber === p);
    const instructionalWeeks = periodWeeks.filter((w) => w.kind === "instructional").length;
    const recessWeeks = periodWeeks.filter((w) => w.kind === "recess").length;
    const recessLabels = Array.from(
      new Set(
        periodWeeks
          .filter((w) => w.kind === "recess" && w.recessLabel)
          .map((w) => w.recessLabel as string),
      ),
    );
    const pStart = periodWeeks[0]?.startDate ?? firstMonday;
    const pEnd = periodWeeks[periodWeeks.length - 1]?.endDate ?? firstMonday;

    periods.push({
      periodNumber: p,
      startDate: pStart,
      endDate: pEnd,
      dateRangeLabel: formatSpanishDateRange(pStart, pEnd),
      instructionalWeeks,
      recessWeeks,
      totalHours: instructionalWeeks * config.weeklyHours,
      recessLabels,
    });
  }

  const monthMap = new Map<string, ProjectedMonth>();
  for (const week of weeks) {
    const key = `${week.year}-${String(week.monthNumber).padStart(2, "0")}`;
    let entry = monthMap.get(key);
    if (!entry) {
      entry = {
        key,
        year: week.year,
        monthNumber: week.monthNumber,
        monthName: week.monthName,
        instructionalWeeks: 0,
        recessWeeks: 0,
        totalHours: 0,
        instructionalWeekNumbers: [],
        recessLabels: [],
        weeks: [],
      };
      monthMap.set(key, entry);
    }
    entry.weeks.push(week);
    if (week.kind === "instructional" && week.instructionalWeekNumber !== null) {
      entry.instructionalWeeks += 1;
      entry.totalHours += config.weeklyHours;
      entry.instructionalWeekNumbers.push(week.instructionalWeekNumber);
    } else if (week.kind === "recess") {
      entry.recessWeeks += 1;
      if (week.recessLabel && !entry.recessLabels.includes(week.recessLabel)) {
        entry.recessLabels.push(week.recessLabel);
      }
    }
  }

  const months = Array.from(monthMap.values());
  const totalRecessWeeks = weeks.filter((w) => w.kind === "recess").length;
  const summaryStart = weeks[0]?.startDate ?? firstMonday;
  const summaryEnd = weeks[weeks.length - 1]?.endDate ?? firstMonday;

  return {
    config,
    weeks,
    periods,
    months,
    summary: {
      startDate: summaryStart,
      endDate: summaryEnd,
      totalInstructionalWeeks: instructionalCount,
      totalRecessWeeks,
      totalCalendarWeeks: weeks.length,
      totalHours: instructionalCount * config.weeklyHours,
      activeRecesses,
    },
  };
}
