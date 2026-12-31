"use client";

import { useCallback, useEffect, useRef } from "react";

/** Cancela operaciones del componente al desmontar el espacio de una sesión. */
export function useRequestSignal() {
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  return useCallback(() => {
    if (!current.current || current.current.signal.aborted) {
      current.current = new AbortController();
    }
    return current.current.signal;
  }, []);
}
