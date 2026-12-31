import { afterEach, expect, it, vi } from "vitest";
import { PATCH as profile } from "./profile/route";
import { PATCH as resource } from "./resources/[id]/route";
import { saveResource } from "@/services/saveResource";
import { AppError, toErrorResponse } from "@/lib/errors";

const authenticate = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ requireAuthenticatedUser: authenticate }));
afterEach(() => vi.restoreAllMocks());

const id = "11111111-1111-4111-8111-111111111111";
const updated_at = "2026-12-31T10:00:00.123456+00:00";
const context = { params: Promise.resolve({ id }) };
const patch = (body: unknown) => new Request("http://localhost", {
  method: "PATCH", body: JSON.stringify(body),
});

function database() {
  const query = {
    from: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(), update: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn(), single: vi.fn(), insert: vi.fn().mockReturnThis(),
  };
  authenticate.mockResolvedValue({ user: { id }, supabase: query });
  return query;
}

it.each([
  { full_name: "Ana" },
  { full_name: "Ana", institution: null, default_grade: null },
  { full_name: "Ana", default_grade: 0 },
])("AD-02 conserva la diferencia entre nulo, cero y omisión %j", async (input) => {
  const db = database();
  db.single.mockResolvedValue({ data: input });
  expect((await profile(patch(input))).status).toBe(200);
  expect(db.update.mock.calls[0][0]).toStrictEqual(input);
});

it.each([500, 502])("AD-07 protege los mensajes internos para %i", async (status) => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const response = toErrorResponse(new AppError("MARCADOR_INTERNO", status, "TEST_ERROR"), "mock");
  expect(response.status).toBe(status);
  const data = await response.json();
  expect(data.code).toBe("TEST_ERROR");
  expect(data.reference).toBeTruthy();
  expect(JSON.stringify([data, log.mock.calls])).not.toContain("MARCADOR_INTERNO");
});

it("AD-10 exige versión y evita sobrescribir una edición concurrente", async () => {
  const db = database();
  expect((await resource(patch({ topic: "Nuevo" }), context)).status).toBe(400);
  expect(db.update).not.toHaveBeenCalled();
  const current = { data: { id, resource_type: "taller" } };
  db.maybeSingle.mockResolvedValueOnce(current).mockResolvedValueOnce({ data: { id, topic: "Nuevo" } })
    .mockResolvedValueOnce(current).mockResolvedValueOnce({ data: null });
  expect((await resource(patch({ updated_at, topic: "Nuevo" }), context)).status).toBe(200);
  const conflict = await resource(patch({ updated_at, topic: "Otra copia" }), context);
  expect(conflict.status).toBe(409);
  expect((await conflict.json()).code).toBe("VERSION_CONFLICT");
  expect(db.eq.mock.calls.filter(([key, value]) => key === "updated_at" && value === updated_at)).toHaveLength(2);
});

it.each([0, 3])("AD-11 impide guardar un grado distinto a %i", async (grado) => {
  const db = database();
  const area = grado === 0 ? "El juego" : "Lenguaje";
  await expect(saveResource(await authenticate(), { grado, area, duracionMinutos: 60 }, {
    tipoRecurso: "rubrica", contenido: { titulo: "Prueba", grado: 4, area, criterios: [] },
  }, "Tema")).rejects.toMatchObject({ status: 502, code: "AI_CONTEXT_MISMATCH" });
  expect(db.insert).not.toHaveBeenCalled();
});

it("AD-18 devuelve una advertencia si falta la fila insertada", async () => {
  const db = database();
  vi.spyOn(console, "error").mockImplementation(() => {});
  db.single.mockResolvedValue({ data: null, error: null });
  const metadata = { grado: 3, area: "Lenguaje" };
  const result = await saveResource(await authenticate(), { ...metadata, duracionMinutos: 60 }, {
    tipoRecurso: "rubrica", contenido: { titulo: "Prueba", ...metadata, criterios: [] },
  }, "Tema");
  expect(result).toMatchObject({ saved: false, id: null, saveWarning: expect.stringContaining("Exporta") });
});
