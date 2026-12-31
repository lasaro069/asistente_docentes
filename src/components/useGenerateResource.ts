"use client";

import { useCallback, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase";
import type {
  GenerateRequest,
  GenerateResponse,
  TipoRecurso,
} from "@/schemas/pedagogicalSchemas";

export type GenerateInput = Pick<
  GenerateRequest,
  | "tipoRecurso"
  | "grado"
  | "area"
  | "tema"
  | "duracionMinutos"
  | "contextoAdicional"
  | "materialReciclable"
  | "incluirAdaptacionDUA"
>;

export type GeneratedResourceResult = GenerateResponse & {
  id: string | null;
  createdAt: string | null;
  saved: boolean;
  saveWarning: string | null;
  meta: {
    grade: number;
    area: string;
    topic: string;
  };
};

interface State {
  loading: boolean;
  error: string | null;
  resource: GeneratedResourceResult | null;
  activeType: TipoRecurso;
}

/** Lógica de generación de recursos pedagógicos: llama al endpoint y expone loading/error. */
export function useGenerateResource() {
  const [state, setState] = useState<State>({
    loading: false,
    error: null,
    resource: null,
    activeType: "planeacion",
  });

  const generate = useCallback(async (input: GenerateInput) => {
    setState({
      loading: true,
      error: null,
      resource: null,
      activeType: input.tipoRecurso,
    });
    try {
      const { data: sessionData } =
        (await getBrowserSupabase()?.auth.getSession()) ?? { data: null };
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error("Debes iniciar sesión para generar recursos.");

      const response = await fetch("/api/resources/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(input),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        const details = Array.isArray(data?.details)
          ? ` ${data.details.map((d: { mensaje: string }) => d.mensaje).join(". ")}`
          : "";
        throw new Error(`${data?.error ?? "No se pudo generar el recurso."}${details}`);
      }

      setState({
        loading: false,
        error: null,
        activeType: input.tipoRecurso,
        resource: {
          id: data.id ?? null,
          createdAt: data.createdAt ?? null,
          saved: Boolean(data.saved),
          saveWarning: data.saveWarning ?? null,
          tipoRecurso: data.tipoRecurso,
          contenido: data.contenido,
          meta: {
            grade: input.grado,
            area: input.area,
            topic: input.tema,
          },
        } as GeneratedResourceResult,
      });
    } catch (error) {
      setState((prev) => ({
        loading: false,
        error: error instanceof Error ? error.message : "Error inesperado de red.",
        resource: null,
        activeType: prev.activeType,
      }));
    }
  }, []);

  const reset = useCallback(
    () =>
      setState((prev) => ({
        loading: false,
        error: null,
        resource: null,
        activeType: prev.activeType,
      })),
    [],
  );

  return { ...state, generate, reset };
}
