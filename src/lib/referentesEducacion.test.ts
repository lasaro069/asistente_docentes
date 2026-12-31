import { describe, expect, it } from "vitest";
import {
  countTotalLinks,
  filterReferentesSections,
  referentesAsideSections,
  referentesMetadata,
} from "./referentesEducacion";

describe("referentesEducacion", () => {
  it("loads metadata and all four document sections from JSON", () => {
    expect(referentesMetadata.entidadRectora).toBe("Ministerio de Educación Nacional (MEN)");
    expect(referentesMetadata.dominiosOficiales.length).toBeGreaterThan(0);
    expect(referentesAsideSections.map((section) => section.id)).toEqual([
      "marco_normativo",
      "referentes_basica_primaria",
      "referentes_preescolar",
      "gestion_institucional",
    ]);
  });

  it("includes all 25 links across top-level documents, compiled decrees, and preescolar subdocuments", () => {
    expect(countTotalLinks(referentesAsideSections)).toBe(25);
  });

  it("ensures every link and child link has a non-empty title and valid https URL", () => {
    for (const section of referentesAsideSections) {
      for (const item of section.items) {
        expect(item.title.trim().length).toBeGreaterThan(0);
        expect(item.url.startsWith("https://")).toBe(true);
        for (const child of item.children ?? []) {
          expect(child.title.trim().length).toBeGreaterThan(0);
          expect(child.url.startsWith("https://")).toBe(true);
        }
      }
    }
  });

  it("returns all sections when query is empty or whitespace", () => {
    expect(filterReferentesSections(referentesAsideSections, "")).toEqual(
      referentesAsideSections,
    );
    expect(filterReferentesSections(referentesAsideSections, "   ")).toEqual(
      referentesAsideSections,
    );
  });

  it("filters accent-insensitively across titles and descriptions", () => {
    const guiaMatches = filterReferentesSections(
      referentesAsideSections,
      "mejoramiento institucional",
    );
    expect(guiaMatches).toHaveLength(1);
    expect(guiaMatches[0].id).toBe("gestion_institucional");
    expect(guiaMatches[0].items.map((item) => item.id)).toEqual(["guia-34"]);

    const educacionMatches = filterReferentesSections(referentesAsideSections, "educacion");
    expect(educacionMatches.length).toBeGreaterThan(0);
  });

  it("surfaces matching nested decrees and preescolar subdocuments", () => {
    const decreto1421 = filterReferentesSections(referentesAsideSections, "1421");
    expect(decreto1421).toHaveLength(1);
    expect(decreto1421[0].id).toBe("marco_normativo");
    expect(decreto1421[0].items[0].id).toBe("decreto-1075-2015");
    expect(decreto1421[0].items[0].children?.map((c) => c.id)).toEqual(["decreto-1421-2017"]);

    const juego = filterReferentesSections(referentesAsideSections, "juego");
    expect(juego).toHaveLength(1);
    expect(juego[0].id).toBe("referentes_preescolar");
    expect(juego[0].items[0].id).toBe("orientaciones-pedagogicas-20-25");
    expect(juego[0].items[0].children?.map((c) => c.id)).toEqual(["doc-22"]);
  });

  it("returns an empty array when no document matches", () => {
    expect(filterReferentesSections(referentesAsideSections, "zzznomatchzzz")).toEqual([]);
  });
});
