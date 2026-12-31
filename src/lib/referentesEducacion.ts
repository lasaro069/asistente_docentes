import rawReferentes from "../../referentes_educacion_colombia.json";

export type ReferenteSectionId =
  | "marco_normativo"
  | "referentes_basica_primaria"
  | "referentes_preescolar"
  | "gestion_institucional";

export interface ReferenteAsideChildLink {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  url: string;
}

export interface ReferenteAsideLink {
  id: string;
  title: string;
  subtitle: string;
  meta?: string;
  badge?: string;
  url: string;
  children?: ReferenteAsideChildLink[];
}

export interface ReferenteAsideSection {
  id: ReferenteSectionId;
  title: string;
  description?: string;
  items: ReferenteAsideLink[];
}

export interface ReferentesMetadata {
  titulo: string;
  entidadRectora: string;
  niveles: string[];
  dominiosOficiales: string[];
  version: string;
}

interface RawBusqueda {
  query: string;
  url: string;
}

interface RawDecretoCompilado {
  id: string;
  nombre: string;
  enfoque: string;
  busqueda: RawBusqueda;
}

interface RawMarcoNormativoItem {
  id: string;
  nombre: string;
  tipo: string;
  anio: number;
  descripcion: string;
  decretos_compilados_clave?: RawDecretoCompilado[];
  busqueda: RawBusqueda;
}

interface RawSubdocumentoPreescolar {
  numero: number;
  titulo: string;
  actividad_rectora: boolean;
  busqueda_url: string;
}

interface RawDocumentoPreescolar {
  id: string;
  nombre: string;
  descripcion: string;
  subdocumentos?: RawSubdocumentoPreescolar[];
  busqueda: RawBusqueda;
}

interface RawReferentePrimaria {
  id: string;
  nombre: string;
  sigla?: string;
  que_define: string;
  alcance_primaria: string;
  busqueda: RawBusqueda;
}

interface RawGestionInstitucional {
  id: string;
  nombre: string;
  descripcion: string;
  busqueda: RawBusqueda;
}

interface RawReferentesJson {
  metadata: {
    titulo: string;
    entidad_rectora: string;
    niveles: string[];
    dominios_oficiales_busqueda: string[];
    version: string;
  };
  marco_normativo: RawMarcoNormativoItem[];
  referentes_preescolar: {
    enfoque: string;
    documentos: RawDocumentoPreescolar[];
  };
  referentes_basica_primaria: RawReferentePrimaria[];
  gestion_institucional: RawGestionInstitucional[];
}

const data = rawReferentes as RawReferentesJson;

export const referentesMetadata: ReferentesMetadata = {
  titulo: data.metadata.titulo,
  entidadRectora: data.metadata.entidad_rectora,
  niveles: data.metadata.niveles,
  dominiosOficiales: data.metadata.dominios_oficiales_busqueda,
  version: data.metadata.version,
};

export const referentesAsideSections: ReferenteAsideSection[] = [
  {
    id: "marco_normativo",
    title: "Marco Normativo",
    items: data.marco_normativo.map((item) => ({
      id: item.id,
      title: item.nombre,
      subtitle: item.descripcion,
      badge: `${item.tipo} · ${item.anio}`,
      url: item.busqueda.url,
      children: item.decretos_compilados_clave?.map((decreto) => ({
        id: decreto.id,
        title: decreto.nombre,
        subtitle: decreto.enfoque,
        url: decreto.busqueda.url,
      })),
    })),
  },
  {
    id: "referentes_basica_primaria",
    title: "Referentes de Básica Primaria (1° a 5°)",
    items: data.referentes_basica_primaria.map((item) => ({
      id: item.id,
      title: item.nombre,
      subtitle: item.que_define,
      meta: item.alcance_primaria,
      badge: item.sigla,
      url: item.busqueda.url,
    })),
  },
  {
    id: "referentes_preescolar",
    title: "Referentes de Preescolar",
    description: data.referentes_preescolar.enfoque,
    items: data.referentes_preescolar.documentos.map((item) => ({
      id: item.id,
      title: item.nombre,
      subtitle: item.descripcion,
      url: item.busqueda.url,
      children: item.subdocumentos?.map((sub) => ({
        id: `doc-${sub.numero}`,
        title: `Doc. ${sub.numero}: ${sub.titulo}`,
        badge: sub.actividad_rectora ? "Actividad rectora" : undefined,
        url: sub.busqueda_url,
      })),
    })),
  },
  {
    id: "gestion_institucional",
    title: "Gestión Institucional",
    items: data.gestion_institucional.map((item) => ({
      id: item.id,
      title: item.nombre,
      subtitle: item.descripcion,
      url: item.busqueda.url,
    })),
  },
];

export function countTotalLinks(sections: ReferenteAsideSection[]): number {
  return sections.reduce(
    (sectionTotal, section) =>
      sectionTotal +
      section.items.reduce(
        (itemTotal, item) => itemTotal + 1 + (item.children?.length ?? 0),
        0,
      ),
    0,
  );
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function matchesQuery(fields: Array<string | undefined>, normalizedQuery: string): boolean {
  return fields.some(
    (field) => field !== undefined && normalizeSearchText(field).includes(normalizedQuery),
  );
}

export function filterReferentesSections(
  sections: ReferenteAsideSection[],
  query: string,
): ReferenteAsideSection[] {
  const normalizedQuery = normalizeSearchText(query.trim());
  if (!normalizedQuery) {
    return sections;
  }

  return sections
    .map((section) => {
      const filteredItems = section.items.reduce<ReferenteAsideLink[]>((acc, item) => {
        const parentMatches = matchesQuery(
          [item.title, item.subtitle, item.meta, item.badge],
          normalizedQuery,
        );

        if (parentMatches) {
          acc.push(item);
          return acc;
        }

        if (item.children && item.children.length > 0) {
          const matchingChildren = item.children.filter((child) =>
            matchesQuery([child.title, child.subtitle, child.badge], normalizedQuery),
          );
          if (matchingChildren.length > 0) {
            acc.push({
              ...item,
              children: matchingChildren,
            });
          }
        }

        return acc;
      }, []);

      if (filteredItems.length === 0) {
        return null;
      }

      return {
        ...section,
        items: filteredItems,
      };
    })
    .filter((section): section is ReferenteAsideSection => section !== null);
}
