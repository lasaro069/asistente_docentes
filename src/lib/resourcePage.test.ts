import { afterEach, it, vi, expect } from "vitest";
import { requestPage } from "./resourcePage";

afterEach(() => vi.unstubAllGlobals());

function load(page: number, signal = new AbortController().signal) {
  const callbacks = { redirect: vi.fn(), success: vi.fn(), failure: vi.fn() };
  const done = requestPage(new URLSearchParams({ page: String(page), pageSize: "12" }), "mock", signal, callbacks);
  return { ...callbacks, done };
}

it.each([13, 25])("AD-03 ajusta la página al pasar de %i registros a uno menos", async (total) => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ items: [], total: total - 1 })));
  const query = load(Math.ceil(total / 12));
  await query.done;
  expect(query.redirect).toHaveBeenCalledWith((total - 1) / 12);
  expect(query.success).not.toHaveBeenCalled();
});

it("AD-03 retrocede ante un rango inválido", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({}, { status: 416 })));
  const query = load(2);
  await query.done;
  expect(query.redirect).toHaveBeenCalledWith(1);
});

it("AD-09 una respuesta anterior tardía no altera filas, total ni carga", async () => {
  let resolve!: (response: Response) => void;
  const first = new Promise<Response>((done) => { resolve = done; });
  vi.stubGlobal("fetch", vi.fn().mockReturnValueOnce(first)
    .mockResolvedValueOnce(Response.json({ items: ["B"], total: 1 })));
  const controller = new AbortController();
  const a = load(1, controller.signal);
  controller.abort();
  const b = load(1);
  await b.done;
  resolve(Response.json({ items: ["A"], total: 2 }));
  await a.done;
  expect(b.success).toHaveBeenCalledWith(["B"], 1);
  expect(a.success).not.toHaveBeenCalled();
  expect(a.failure).not.toHaveBeenCalled();
  expect(a.redirect).not.toHaveBeenCalled();
});
