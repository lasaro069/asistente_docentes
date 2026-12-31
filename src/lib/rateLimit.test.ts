import { afterEach, describe, expect, it, vi } from "vitest";
import type { AuthenticatedContext } from "./auth";
import { allowRequest, checkGenerationQuota } from "./rateLimit";

describe("rateLimit", () => {
  it("permite peticiones hasta el máximo y bloquea el exceso", () => {
    const key = `user-test-${Date.now()}`;
    expect(allowRequest(key, 2, 60_000)).toBe(true);
    expect(allowRequest(key, 2, 60_000)).toBe(true);
    expect(allowRequest(key, 2, 60_000)).toBe(false);
  });

  it("mantiene contadores independientes por usuario", () => {
    const keyA = `user-a-${Date.now()}`;
    const keyB = `user-b-${Date.now()}`;
    expect(allowRequest(keyA, 1, 60_000)).toBe(true);
    expect(allowRequest(keyA, 1, 60_000)).toBe(false);
    expect(allowRequest(keyB, 1, 60_000)).toBe(true);
  });
});

describe("AD-14 cuota compartida", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("dos clientes usan la misma cuota y no envían identificadores elegidos por el cliente", async () => {
    vi.stubEnv("GENERATION_QUOTA_STORE", "postgres");
    let remaining = 10;
    const replica = () => ({
      supabase: { rpc: vi.fn(async () => ({ data: remaining-- > 0, error: null })) },
      user: { id: "docente" },
    }) as unknown as AuthenticatedContext;
    const a = replica();
    const b = replica();
    for (let i = 0; i < 10; i++) await checkGenerationQuota(i % 2 ? a : b);
    await expect(checkGenerationQuota(a)).rejects.toMatchObject({ status: 429 });
    expect(b.supabase.rpc).toHaveBeenCalledWith("consume_generation_quota");
  });

  it("no cambia a cuota local cuando falla la RPC", async () => {
    vi.stubEnv("GENERATION_QUOTA_STORE", "postgres");
    const auth = { supabase: { rpc: async () => ({ error: {} }) } } as unknown as AuthenticatedContext;
    await expect(checkGenerationQuota(auth)).rejects.toMatchObject({ status: 503 });
  });

  it("recupera la cuota local al expirar la ventana", () => {
    vi.useFakeTimers();
    try {
      expect(allowRequest("expira", 1)).toBe(true);
      expect(allowRequest("expira", 1)).toBe(false);
      vi.advanceTimersByTime(60_000);
      expect(allowRequest("expira", 1)).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});
