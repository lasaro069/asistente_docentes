import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { SessionPage } from "./SessionPage";
import Home from "@/app/page";

const auth = vi.hoisted(() => vi.fn());
vi.mock("./useAuthSession", () => ({ useAuthSession: auth }));
vi.mock("./AppHeader", () => ({ AppHeader: () => null }));
vi.mock("./AuthPanel", () => ({ AuthPanel: () => "Acceso" }));
vi.mock("./GeneratorForm", () => ({ GeneratorForm: () => null }));
vi.mock("./ResourceViewer", () => ({ ResourceViewer: () => "Resultado previo" }));
vi.mock("./useGenerateResource", () => ({ useGenerateResource: () => ({ resource: {} }) }));

afterEach(() => vi.unstubAllGlobals());

it("AD-01 oculta el resultado previo sin sesión y durante la inicialización", () => {
  vi.stubGlobal("React", React);
  auth.mockReturnValue({ session: null, authReady: false });
  expect(renderToStaticMarkup(<Home />)).not.toContain("Resultado previo");
  auth.mockReturnValue({ session: null, authReady: true });
  const html = renderToStaticMarkup(<Home />);
  expect(html).toContain("Acceso");
  expect(html).not.toContain("Resultado previo");
});

it("AD-01 cambia el árbol privado al cambiar de identidad, no al renovar el token", () => {
  vi.stubGlobal("React", React);
  function content() { return null; }
  function key(id: string, token: string) {
    auth.mockReturnValue({ authReady: true, session: { user: { id }, access_token: token } });
    const main = SessionPage({ content });
    return main.props.children[1].key;
  }
  expect(key("A", "primero")).toBe(key("A", "renovado"));
  expect(key("B", "otro")).not.toBe(key("A", "primero"));
  expect(renderToStaticMarkup(<Home />)).toContain("Resultado previo");
});
