"use client";

import { useCallback, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase";
import type { GenerateRequest, Planeacion } from "@/schemas/pedagogicalSchemas";

export type GenerateInput = Pick<
  GenerateRequest,
  | "grado"
  | "area"
  | "tema"
  | "duracionMinutos"
  | "contextoAdicional"
  | "materialReciclable"
  | "incluirAdaptacionDUA"
>;

interface State {
  loading: boolean;
  error: string | null;
  planeacion: Planeacion | null;
}

/** Lógica de generación de planeaciones: llama al endpoint y expone loading/error. */
export function useGenerateResource() {
  const [state, setState] = useState<State>({ loading: false, error: null, planeacion: null });

  const generate = useCallback(async (input: GenerateInput) => {
    setState({ loading: true, error: null, planeacion: null });
    try {
      const { data: sessionData } = (await getBrowserSupabase()?.auth.getSession()) ?? { data: null };
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error("Debes iniciar sesión para generar planeaciones.");
      const response = await fetch("/api/resources/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...input, tipoRecurso: "planeacion" }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        const details = Array.isArray(data?.details)
          ? ` ${data.details.map((d: { mensaje: string }) => d.mensaje).join(". ")}`
          : "";
        throw new Error(`${data?.error ?? "No se pudo generar la planeación."}${details}`);
      }
      setState({ loading: false, error: null, planeacion: data.contenido as Planeacion });
    } catch (error) {
      setState({
        loading: false,
        error: error instanceof Error ? error.message : "Error inesperado de red.",
        planeacion: null,
      });
    }
  }, []);

  const reset = useCallback(() => setState({ loading: false, error: null, planeacion: null }), []);

  return { ...state, generate, reset };
}
