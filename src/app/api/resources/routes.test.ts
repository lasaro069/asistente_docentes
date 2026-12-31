import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockGetUser, mockInsertSingle, mockListRange, mockRequireAuth, mockGenerateResource } =
  vi.hoisted(() => ({
    mockGetUser: vi.fn(),
    mockInsertSingle: vi.fn(),
    mockListRange: vi.fn(),
    mockRequireAuth: vi.fn(),
    mockGenerateResource: vi.fn(),
  }));

vi.mock("@/lib/supabase", () => ({
  getServerSupabase: vi.fn(() => ({
    auth: { getUser: mockGetUser },
    from: vi.fn(() => ({
      insert: vi.fn(() => ({
        select: vi.fn(() => ({ single: mockInsertSingle })),
      })),
    })),
  })),
}));

vi.mock("@/lib/auth", () => ({
  requireAuthenticatedUser: mockRequireAuth,
}));

vi.mock("@/services/vertexAiService", () => ({
  generatePedagogicalResource: mockGenerateResource,
}));

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return {
    ...actual,
    connection: vi.fn(async () => undefined),
  };
});

import { GET as healthGet } from "@/app/api/health/route";
import { POST as generatePost } from "@/app/api/resources/generate/route";
import { GET as listGet } from "@/app/api/resources/route";
import { AppError } from "@/lib/errors";

describe("API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/health responde 200 ok", async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe("ok");
  });

  it("POST /api/resources/generate devuelve 401 si no hay autenticación", async () => {
    mockRequireAuth.mockRejectedValueOnce(new AppError("Debes iniciar sesión.", 401, "UNAUTHORIZED"));
    const req = new Request("http://localhost/api/resources/generate", {
      method: "POST",
      body: JSON.stringify({}),
    });
    const res = await generatePost(req);
    expect(res.status).toBe(401);
  });

  it("POST /api/resources/generate devuelve 400 con payload inválido", async () => {
    mockRequireAuth.mockResolvedValueOnce({
      user: { id: "user-invalid-test" },
      supabase: {},
    });
    const req = new Request("http://localhost/api/resources/generate", {
      method: "POST",
      headers: { Authorization: "Bearer token" },
      body: JSON.stringify({ grado: 9, area: "Matemáticas", tema: "a" }),
    });
    const res = await generatePost(req);
    expect(res.status).toBe(400);
  });

  it("POST /api/resources/generate genera y retorna id cuando guarda", async () => {
    mockRequireAuth.mockResolvedValueOnce({
      user: { id: "user-ok-test" },
      supabase: {
        from: vi.fn(() => ({
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn(async () => ({
                data: { id: "11111111-1111-4111-8111-111111111111", created_at: "2026-12-30T00:00:00Z" },
                error: null,
              })),
            })),
          })),
        })),
      },
    });
    mockGenerateResource.mockResolvedValueOnce({
      tipoRecurso: "rubrica",
      contenido: {
        titulo: "Rúbrica",
        grado: 3,
        area: "Matemáticas",
        criterios: [],
      },
    });

    const req = new Request("http://localhost/api/resources/generate", {
      method: "POST",
      headers: { Authorization: "Bearer token" },
      body: JSON.stringify({
        tipoRecurso: "rubrica",
        grado: 3,
        area: "Matemáticas",
        tema: "Fracciones",
      }),
    });
    const res = await generatePost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.saved).toBe(true);
    expect(json.id).toBe("11111111-1111-4111-8111-111111111111");
  });

  it("GET /api/resources retorna listado paginado", async () => {
    const queryBuilder = {
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      range: mockListRange.mockResolvedValueOnce({
        data: [{ id: "11111111-1111-4111-8111-111111111111", topic: "Vocales" }],
        count: 1,
        error: null,
      }),
      eq: vi.fn().mockReturnThis(),
      ilike: vi.fn().mockReturnThis(),
    };

    mockRequireAuth.mockResolvedValueOnce({
      user: { id: "user-list-test" },
      supabase: { from: vi.fn(() => queryBuilder) },
    });

    const req = new Request("http://localhost/api/resources?page=1&pageSize=12", {
      headers: { Authorization: "Bearer token" },
    });
    const res = await listGet(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.total).toBe(1);
    expect(json.items).toHaveLength(1);
  });
});
