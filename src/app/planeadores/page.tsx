"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AuthPanel } from "@/components/AuthPanel";
import { ErrorState } from "@/components/ErrorState";
import { LoadingState } from "@/components/LoadingState";
import { ResourceViewer } from "@/components/ResourceViewer";
import { CalendarProjectionSummary } from "@/components/planner/CalendarProjectionSummary";
import { PlannerConfigForm } from "@/components/planner/PlannerConfigForm";
import { PlannerGuideViewer } from "@/components/planner/PlannerGuideViewer";
import { useGeneratePlanner } from "@/components/planner/useGeneratePlanner";
import { useAuthSession } from "@/components/useAuthSession";
import {
  createDefaultCalendarConfig,
  projectAcademicCalendar,
  type AcademicCalendarConfig,
} from "@/lib/academicCalendar";
import { AREAS } from "@/schemas/pedagogicalSchemas";
import {
  scopeToPlannerResourceType,
  type PlannerScope,
} from "@/schemas/plannerSchemas";

export default function PlaneadoresPage() {
  const { session, authReady, accessToken, signOut } = useAuthSession();
  const { loading, error, planner, activeScope, generate, reset } =
    useGeneratePlanner();

  const [grado, setGrado] = useState<number>(1);
  const gradeTouched = useRef(false);
  const [area, setArea] = useState<(typeof AREAS)[number]>("Lenguaje");
  const [scope, setScope] = useState<PlannerScope>("diario");
  const [calendarConfig, setCalendarConfig] = useState<AcademicCalendarConfig>(() =>
    createDefaultCalendarConfig(2026, 3, 5),
  );
  const [selectedMonth, setSelectedMonth] = useState<string>("2026-10");
  const [selectedWeekNumber, setSelectedWeekNumber] = useState<number>(6);
  const [selectedDate, setSelectedDate] = useState<string>("2026-02-24");
  const [duracionMinutos, setDuracionMinutos] = useState<number>(60);
  const [temaEnfoque, setTemaEnfoque] = useState<string>("");
  const [materialReciclable, setMaterialReciclable] = useState<boolean>(true);
  const [incluirAdaptacionDUA, setIncluirAdaptacionDUA] = useState<boolean>(true);
  const [contextoAdicional, setContextoAdicional] = useState<string>("");

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    fetch("/api/profile", {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((profile) => {
        if (!cancelled && profile?.default_grade && !gradeTouched.current) {
          setGrado(profile.default_grade);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const projection = useMemo(
    () => projectAcademicCalendar(calendarConfig),
    [calendarConfig],
  );

  function handleCalendarConfigChange(next: AcademicCalendarConfig) {
    setCalendarConfig(next);
    const nextProjection = projectAcademicCalendar(next);
    if (!nextProjection.months.some((m) => m.key === selectedMonth)) {
      const october = nextProjection.months.find((m) => m.monthNumber === 10);
      setSelectedMonth(october?.key ?? nextProjection.months[0]?.key ?? "");
    }
  }

  function handleLoadLenguaje1Example() {
    gradeTouched.current = true;
    setGrado(1);
    setArea("Lenguaje");
    setScope("anual");
  }

  function handleGenerate() {
    generate({
      grado,
      area,
      scope,
      selectedMonth,
      selectedWeekNumber,
      selectedDate,
      duracionMinutos,
      calendarConfig,
      materialReciclable,
      incluirAdaptacionDUA,
      temaEnfoque: temaEnfoque.trim() || undefined,
      contextoAdicional: contextoAdicional.trim() || undefined,
    });
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6">
      <AppHeader email={session?.user.email} onSignOut={signOut} />

      {!authReady ? null : !session ? (
        <AuthPanel />
      ) : (
        <>
          <PlannerConfigForm
            grado={grado}
            area={area}
            scope={scope}
            selectedMonth={selectedMonth}
            selectedWeekNumber={selectedWeekNumber}
            selectedDate={selectedDate}
            duracionMinutos={duracionMinutos}
            temaEnfoque={temaEnfoque}
            materialReciclable={materialReciclable}
            incluirAdaptacionDUA={incluirAdaptacionDUA}
            contextoAdicional={contextoAdicional}
            loading={loading}
            calendarConfig={calendarConfig}
            projection={projection}
            onChangeGrado={(g) => {
              gradeTouched.current = true;
              setGrado(g);
            }}
            onChangeArea={setArea}
            onChangeScope={setScope}
            onChangeSelectedMonth={setSelectedMonth}
            onChangeSelectedWeekNumber={setSelectedWeekNumber}
            onChangeSelectedDate={setSelectedDate}
            onChangeDuracionMinutos={setDuracionMinutos}
            onChangeTemaEnfoque={setTemaEnfoque}
            onChangeMaterialReciclable={setMaterialReciclable}
            onChangeIncluirAdaptacionDUA={setIncluirAdaptacionDUA}
            onChangeContextoAdicional={setContextoAdicional}
            onChangeCalendarConfig={handleCalendarConfigChange}
            onLoadLenguaje1Example={handleLoadLenguaje1Example}
            onGenerate={handleGenerate}
          />

          <CalendarProjectionSummary
            projection={projection}
            scope={scope}
            selectedMonth={selectedMonth}
            selectedWeekNumber={selectedWeekNumber}
            selectedDate={selectedDate}
          />

          {loading && (
            <LoadingState tipoRecurso={scopeToPlannerResourceType(activeScope)} />
          )}
          {error && <ErrorState message={error} onRetry={reset} />}

          {planner && (
            <div className="space-y-3">
              {planner.id && (
                <div className="no-print flex justify-end">
                  <Link
                    href={`/recursos/${planner.id}`}
                    className="text-sm font-medium text-indigo-600 underline hover:text-indigo-700"
                  >
                    Abrir en detalle / editar →
                  </Link>
                </div>
              )}
              <ResourceViewer
                resource={planner}
                resourceId={planner.id}
                saved={planner.saved}
                saveWarning={planner.saveWarning}
                meta={planner.meta}
              />
            </div>
          )}

          <PlannerGuideViewer
            grado={grado}
            area={area}
            scope={scope}
            selectedMonth={selectedMonth}
            projection={projection}
          />
        </>
      )}
    </main>
  );
}
