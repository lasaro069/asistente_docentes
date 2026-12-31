"use client";

import { useEffect, useState } from "react";
import { useRequestSignal } from "@/components/useRequestSignal";
import { requestPage } from "@/lib/resourcePage";
import { Loader2 } from "lucide-react";
import { ErrorState } from "@/components/ErrorState";
import { ResourceFilters, type ResourceFilterValues } from "@/components/ResourceFilters";
import { ResourceList, type ResourceListItem } from "@/components/ResourceList";
import { SessionPage, type SessionProps } from "@/components/SessionPage";

const INITIAL_FILTERS: ResourceFilterValues = {
  tipoRecurso: "",
  grado: "",
  area: "",
  q: "",
};

const PAGE_SIZE = 12;

export default function RecursosPage() {
  return <SessionPage content={Workspace} />;
}

function Workspace({ accessToken }: SessionProps) {
  const [filters, setFilters] = useState<ResourceFilterValues>(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ResourceListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
    if (filters.tipoRecurso) params.set("tipoRecurso", filters.tipoRecurso);
    if (filters.grado) params.set("grado", filters.grado);
    if (filters.area) params.set("area", filters.area);
    if (filters.q.trim()) params.set("q", filters.q.trim());

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      setError(null);
      void requestPage(params, accessToken, controller.signal, {
        redirect: setPage,
        success: (rows, count) => {
          setItems(rows);
          setTotal(count);
          setLoading(false);
        },
        failure: (message) => {
          setError(message);
          setItems([]);
          setLoading(false);
        },
      });
    }, filters.q.trim() ? 250 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [accessToken, filters, page, revision]);

  const requestSignal = useRequestSignal();
  async function handleExport(id: string, format: "pdf" | "docx") {
    if (!accessToken) return;
    setBusyId(id);
    setError(null);
    try {
      const signal = requestSignal();
      const response = await fetch(`/api/resources/${id}/export?format=${format}`, {
        signal,
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "No se pudo exportar el recurso.");
      }
      const blob = await response.blob();
      if (signal.aborted) return;
      const disposition = response.headers.get("content-disposition") ?? "";
      const filename = disposition.match(/filename="([^"]+)"/i)?.[1] ?? `recurso.${format}`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al exportar.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string, topic: string) {
    if (!accessToken) return;
    if (!window.confirm(`¿Eliminar "${topic}"? Esta acción no se puede deshacer.`)) {
      return;
    }
    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(`/api/resources/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error ?? "No se pudo eliminar el recurso.");
      }
      setRevision((current) => current + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar.");
    } finally {
      setBusyId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Mis recursos guardados</h2>
        <span className="text-sm text-slate-600">{total} en total</span>
      </div>
      <ResourceFilters
        values={filters}
        onChange={(next) => {
          setPage(1);
          setFilters(next);
        }}
        onReset={() => {
          setPage(1);
          setFilters(INITIAL_FILTERS);
        }}
      />
      {error && <ErrorState message={error} onRetry={() => setError(null)} />}
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-10 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" aria-hidden="true" />
          Cargando biblioteca…
        </div>
      ) : (
        <ResourceList
          items={items}
          busyId={busyId}
          onExport={handleExport}
          onDelete={handleDelete}
        />
      )}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-slate-600">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 disabled:opacity-50"
          >
            Anterior
          </button>
          <span>
            Página {page} de {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      )}
    </>
  );
}
