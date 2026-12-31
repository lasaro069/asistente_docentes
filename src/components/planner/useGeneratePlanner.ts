"use client";

import { useRequestSignal } from "@/components/useRequestSignal";
import { useCallback, useState } from "react";
import type {
  PlannerGenerateRequest,
  PlannerGenerateResponse,
  PlannerScope,
} from "@/schemas/plannerSchemas";

export type GeneratedPlannerResult = PlannerGenerateResponse & {
  id: string | null;
  createdAt: string | null;
  saved: boolean;
  saveWarning: string | null;
  topic: string;
  meta: {
    grade: number;
    area: string;
    topic: string;
  };
};

interface State {
  loading: boolean;
  error: string | null;
  planner: GeneratedPlannerResult | null;
  activeScope: PlannerScope;
}

/** Hook de generación de planeadores curriculares con IA y guardado en biblioteca. */
export function useGeneratePlanner(token: string) {
  const [state, setState] = useState<State>({
    loading: false,
    error: null,
    planner: null,
    activeScope: "anual",
  });

  const requestSignal = useRequestSignal();
  const generate = useCallback(async (input: PlannerGenerateRequest) => {
    const signal = requestSignal();
    setState({
      loading: true,
      error: null,
      planner: null,
      activeScope: input.scope,
    });
    try {
      const response = await fetch("/api/planners/generate", {
        signal,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      });

      const data = await response.json().catch(() => null);
      if (signal.aborted) return;
      if (!response.ok || !data) {
        const details = Array.isArray(data?.details)
          ? ` ${data.details.map((d: { mensaje: string }) => d.mensaje).join(". ")}`
          : "";
        throw new Error(`${data?.error ?? "No se pudo generar el planeador."}${details}`);
      }

      setState({
        loading: false,
        error: null,
        activeScope: input.scope,
        planner: {
          id: data.id ?? null,
          createdAt: data.createdAt ?? null,
          saved: Boolean(data.saved),
          saveWarning: data.saveWarning ?? null,
          tipoRecurso: data.tipoRecurso,
          contenido: data.contenido,
          topic: data.topic ?? `${input.area} ${input.grado}.°`,
          meta: {
            grade: input.grado,
            area: input.area,
            topic: data.topic ?? `${input.area} ${input.grado}.°`,
          },
        } as GeneratedPlannerResult,
      });
    } catch (error) {
      if (signal.aborted) return;
      setState((prev) => ({
        loading: false,
        error: error instanceof Error ? error.message : "Error inesperado de red.",
        planner: null,
        activeScope: prev.activeScope,
      }));
    }
  }, [token, requestSignal]);

  const reset = useCallback(
    () =>
      setState((prev) => ({
        loading: false,
        error: null,
        planner: null,
        activeScope: prev.activeScope,
      })),
    [],
  );

  return { ...state, generate, reset };
}
