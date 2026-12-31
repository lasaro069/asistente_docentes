import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ReferentesAside } from "./ReferentesAside";

const mockAuth = vi.hoisted(() => vi.fn());
const mockPathname = vi.hoisted(() => vi.fn(() => "/"));

vi.mock("./useAuthSession", () => ({ useAuthSession: mockAuth }));
vi.mock("next/navigation", () => ({ usePathname: mockPathname }));

beforeEach(() => {
  vi.stubGlobal("React", React);
  mockPathname.mockReturnValue("/");
});
afterEach(() => vi.unstubAllGlobals());

it("oculta el aside durante la carga inicial y sin sesión activa", () => {
  mockAuth.mockReturnValue({ session: null, authReady: false, isRecovery: false });
  expect(renderToStaticMarkup(<ReferentesAside />)).toBe("");

  mockAuth.mockReturnValue({ session: null, authReady: true, isRecovery: false });
  expect(renderToStaticMarkup(<ReferentesAside />)).toBe("");
});

it("oculta el aside durante recuperación de contraseña y en /restablecer-contrasena", () => {
  mockAuth.mockReturnValue({
    session: { user: { id: "u1" } },
    authReady: true,
    isRecovery: true,
  });
  expect(renderToStaticMarkup(<ReferentesAside />)).toBe("");

  mockAuth.mockReturnValue({
    session: { user: { id: "u1" } },
    authReady: true,
    isRecovery: false,
  });
  mockPathname.mockReturnValue("/restablecer-contrasena");
  expect(renderToStaticMarkup(<ReferentesAside />)).toBe("");
});

it("muestra el aside cuando hay sesión activa en la aplicación", () => {
  mockAuth.mockReturnValue({
    session: { user: { id: "u1" } },
    authReady: true,
    isRecovery: false,
  });
  const html = renderToStaticMarkup(<ReferentesAside />);
  expect(html).toContain("Documentos rectores");
});
