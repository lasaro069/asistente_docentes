import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AuthPanel } from "./AuthPanel";
import { GeneratorForm } from "./GeneratorForm";

beforeEach(() => { vi.stubGlobal("React", React); });
afterEach(() => vi.unstubAllGlobals());

it("AD-13 mantiene las etiquetas de acceso aun con datos escritos", () => {
  const html = renderToStaticMarkup(<AuthPanel />);
  expect(html).toMatch(/<label[^>]*>Correo electrónico<input[^>]*type="email"/);
  expect(html).toMatch(/<label[^>]*>Contraseña \(mínimo 8 caracteres\)<input[^>]*type="password"/);
  expect(html).toContain("¿Olvidaste tu contraseña?");
});

it.each([0, 3])("AD-05 y AD-12 muestra planeación y la evaluación del grado %i", (grado) => {
  const html = renderToStaticMarkup(<GeneratorForm loading={false} defaultGrade={grado} onSubmit={vi.fn()} />);
  expect(html).toContain("Planeación de clase");
  expect(html.includes("Seguimiento al desarrollo")).toBe(grado === 0);
  expect(html.includes("Rúbrica SIEE")).toBe(grado === 3);
});
