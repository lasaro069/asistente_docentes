import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultCalendarConfig } from "@/lib/academicCalendar";
import { AppError } from "@/lib/errors";

const { mockRequireAuth, mockGeneratePlanner } = vi.hoisted(() => ({
  mockRequireAuth: vi.fn(),
  mockGeneratePlanner: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  requireAuthenticatedUser: mockRequireAuth,
}));

vi.mock("@/services/plannerAiService", () => ({
  generateCurricularPlanner: mockGeneratePlanner,
}));

import { POST as generatePlannerPost } from "@/app/api/planners/generate/route";

describe("POST /api/planners/generate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("devuelve 401 si no hay autenticación", async () => {
    mockRequireAuth.mockRejectedValueOnce(
      new AppError("Debes iniciar sesión.", 401, "UNAUTHORIZED"),
    );
    const req = new Request("http://localhost/api/planners/generate", {
      method: "POST",
      body: JSON.stringify({}),
    });
    const res = await generatePlannerPost(req);
    expect(res.status).toBe(401);
  });

  it("devuelve 400 con payload inválido", async () => {
    mockRequireAuth.mockResolvedValueOnce({
      user: { id: "planner-invalid-user" },
      supabase: {},
    });
    const req = new Request("http://localhost/api/planners/generate", {
      method: "POST",
      headers: { Authorization: "Bearer token" },
      body: JSON.stringify({ grado: 9, area: "Matemáticas", scope: "anual" }),
    });
    const res = await generatePlannerPost(req);
    expect(res.status).toBe(400);
  });

  it("genera y guarda el planeador devolviendo id y saved=true", async () => {
    mockRequireAuth.mockResolvedValueOnce({
      user: { id: "planner-ok-user" },
      supabase: {
        from: vi.fn(() => ({
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn(async () => ({
                data: {
                  id: "22222222-2222-4222-8222-222222222222",
                  created_at: "2026-12-31T00:00:00Z",
                },
                error: null,
              })),
            })),
          })),
        })),
      },
    });
    mockGeneratePlanner.mockResolvedValueOnce({
      tipoRecurso: "planeador_anual",
      topic: "Anual 2026 · Lenguaje 1.°",
      contenido: { titulo: "Planeador Anual", grado: 1, area: "Lenguaje" },
    });

    const req = new Request("http://localhost/api/planners/generate", {
      method: "POST",
      headers: { Authorization: "Bearer token" },
      body: JSON.stringify({
        grado: 1,
        area: "Lenguaje",
        scope: "anual",
        selectedMonth: "2026-10",
        selectedWeekNumber: 6,
        selectedDate: "2026-02-24",
        duracionMinutos: 60,
        calendarConfig: createDefaultCalendarConfig(2026, 3, 5),
      }),
    });

    const res = await generatePlannerPost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.saved).toBe(true);
    expect(json.id).toBe("22222222-2222-4222-8222-222222222222");
    expect(json.saveWarning).toBeNull();
  });

  it("degrada con saveWarning si el insert en Supabase falla por constraint", async () => {
    mockRequireAuth.mockResolvedValueOnce({
      user: { id: "planner-warn-user" },
      supabase: {
        from: vi.fn(() => ({
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn(async () => ({
                data: null,
                error: { code: "23514", message: 'violates check constraint "pedagogical_resources_resource_type_check"' },
              })),
            })),
          })),
        })),
      },
    });
    mockGeneratePlanner.mockResolvedValueOnce({
      tipoRecurso: "planeador_semanal",
      topic: "Sem. 6 · Fracciones",
      contenido: { titulo: "Planeador Semanal", grado: 3, area: "Matemáticas" },
    });

    const req = new Request("http://localhost/api/planners/generate", {
      method: "POST",
      headers: { Authorization: "Bearer token" },
      body: JSON.stringify({
        grado: 3,
        area: "Matemáticas",
        scope: "semanal",
        selectedMonth: "2026-10",
        selectedWeekNumber: 6,
        selectedDate: "2026-02-24",
        duracionMinutos: 60,
        calendarConfig: createDefaultCalendarConfig(2026, 3, 5),
      }),
    });

    const res = await generatePlannerPost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.saved).toBe(false);
    expect(json.id).toBeNull();
    expect(json.saveWarning).toContain("No se guardó");
    expect(json.saveWarning).not.toContain("resource_type");
  });
});
