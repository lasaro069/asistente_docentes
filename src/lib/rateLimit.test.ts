import { describe, expect, it } from "vitest";
import { allowRequest } from "./rateLimit";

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
