"use client";

import { useCallback, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase";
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
export function useGeneratePlanner() {
  const [state, setState] = useState<State>({
    loading: false,
    error: null,
    planner: null,
    activeScope: "anual",
  });

  const generate = useCallback(async (input: PlannerGenerateRequest) => {
    setState({
      loading: true,
      error: null,
      planner: null,
      activeScope: input.scope,
    });
    try {
      const { data: sessionData } =
        (await getBrowserSupabase()?.auth.getSession()) ?? { data: null };
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error("Debes iniciar sesión para generar planeadores.");

      const response = await fetch("/api/planners/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      });

      const data = await response.json().catch(() => null);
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
      setState((prev) => ({
        loading: false,
        error: error instanceof Error ? error.message : "Error inesperado de red.",
        planner: null,
        activeScope: prev.activeScope,
      }));
    }
  }, []);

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
