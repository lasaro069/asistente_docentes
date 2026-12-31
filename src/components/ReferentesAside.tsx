"use client";

import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BookMarked,
  Building2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Palette,
  Scale,
  Search,
  X,
} from "lucide-react";
import {
  countTotalLinks,
  filterReferentesSections,
  referentesAsideSections,
  referentesMetadata,
  type ReferenteSectionId,
} from "@/lib/referentesEducacion";
import { useAuthSession } from "./useAuthSession";

const SECTION_ICONS: Record<ReferenteSectionId, typeof Scale> = {
  marco_normativo: Scale,
  referentes_basica_primaria: GraduationCap,
  referentes_preescolar: Palette,
  gestion_institucional: Building2,
};

const DEFAULT_EXPANDED: Record<ReferenteSectionId, boolean> = {
  marco_normativo: true,
  referentes_basica_primaria: true,
  referentes_preescolar: false,
  gestion_institucional: false,
};

export function ReferentesAside() {
  const { session, authReady, isRecovery } = useAuthSession();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<ReferenteSectionId, boolean>>(DEFAULT_EXPANDED);

  const filteredSections = useMemo(
    () => filterReferentesSections(referentesAsideSections, query),
    [query],
  );

  const totalLinks = useMemo(() => countTotalLinks(referentesAsideSections), []);
  const visibleLinks = useMemo(() => countTotalLinks(filteredSections), [filteredSections]);
  const hasQuery = query.trim().length > 0;

  if (!authReady || !session || isRecovery || pathname === "/restablecer-contrasena") {
    return null;
  }

  function toggleSection(id: ReferenteSectionId) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <aside
      aria-label="Documentos rectores de la educación en Colombia"
      className="no-print w-full lg:sticky lg:top-6 lg:w-80 lg:shrink-0 xl:w-96"
    >
      <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:max-h-[calc(100vh-3rem)]">
        <div className="space-y-3 border-b border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <BookMarked className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-slate-900">Documentos rectores</h2>
                <p className="text-xs text-slate-600">{referentesMetadata.entidadRectora}</p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200">
              {hasQuery ? `${visibleLinks}/${totalLinks}` : `${totalLinks} enlaces`}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {referentesMetadata.niveles.map((nivel) => (
              <span
                key={nivel}
                className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200"
              >
                {nivel}
              </span>
            ))}
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar ley, decreto, DBA, EBC…"
              aria-label="Filtrar documentos rectores"
              className="w-full rounded-md border border-slate-300 bg-white py-1.5 pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 divide-y divide-slate-200 overflow-y-auto">
          {filteredSections.length === 0 ? (
            <div className="space-y-2 p-6 text-center">
              <p className="text-sm text-slate-600">
                No se encontraron documentos para &ldquo;{query.trim()}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-xs font-medium text-indigo-600 underline hover:text-indigo-700"
              >
                Mostrar todos los documentos
              </button>
            </div>
          ) : (
            filteredSections.map((section) => {
              const Icon = SECTION_ICONS[section.id];
              const isOpen = hasQuery ? true : expanded[section.id];
              const sectionCount = countTotalLinks([section]);

              return (
                <section key={section.id} className="bg-white">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleSection(section.id)}
                    className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                      <span className="text-sm font-semibold text-slate-900">{section.title}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span>{sectionCount}</span>
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="space-y-3 px-4 pb-4">
                      {section.description && (
                        <p className="rounded-md bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
                          {section.description}
                        </p>
                      )}

                      <ul className="space-y-2.5">
                        {section.items.map((item) => (
                          <li
                            key={item.id}
                            className="rounded-lg border border-slate-200 bg-slate-50/50 p-2.5"
                          >
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex items-start justify-between gap-2 text-xs font-semibold text-indigo-700 hover:text-indigo-800 hover:underline"
                            >
                              <span>{item.title}</span>
                              <ExternalLink
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500 transition-transform group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </a>

                            {item.badge && (
                              <span className="mt-1 inline-block rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700 ring-1 ring-indigo-200">
                                {item.badge}
                              </span>
                            )}

                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              {item.subtitle}
                            </p>

                            {item.meta && (
                              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                                <span className="font-medium text-slate-700">Alcance:</span>{" "}
                                {item.meta}
                              </p>
                            )}

                            {item.children && item.children.length > 0 && (
                              <ul className="mt-2.5 space-y-2 border-l-2 border-indigo-100 pl-2.5">
                                {item.children.map((child) => (
                                  <li key={child.id} className="space-y-0.5">
                                    <a
                                      href={child.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="group inline-flex items-start gap-1.5 text-xs font-medium text-slate-800 hover:text-indigo-700 hover:underline"
                                    >
                                      <span>{child.title}</span>
                                      <ExternalLink
                                        className="mt-0.5 h-3 w-3 shrink-0 text-slate-400 group-hover:text-indigo-600"
                                        aria-hidden="true"
                                      />
                                    </a>
                                    {child.badge && (
                                      <div>
                                        <span className="inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                                          {child.badge}
                                        </span>
                                      </div>
                                    )}
                                    {child.subtitle && (
                                      <p className="text-[11px] leading-snug text-slate-600">
                                        {child.subtitle}
                                      </p>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              );
            })
          )}
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] text-slate-500">
          <span className="font-medium text-slate-700">Fuentes oficiales:</span>{" "}
          {referentesMetadata.dominiosOficiales.join(" · ")}
        </div>
      </div>
    </aside>
  );
}
