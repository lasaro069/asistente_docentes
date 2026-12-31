"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ErrorState } from "@/components/ErrorState";
import { ResourceEditor } from "@/components/ResourceEditor";
import { ResourceViewer } from "@/components/ResourceViewer";
import { SessionPage, type SessionProps } from "@/components/SessionPage";
import type { AnyResource, AnyResourceType } from "@/schemas/allResources";

interface StoredResource {
  id: string;
  updated_at: string;
  resource_type: AnyResourceType;
  grade: number;
  area: string;
  topic: string;
  content: AnyResource["contenido"];
}

function RecursoDetalleContent() {
  const { id } = useParams<{ id: string }>();
  return <SessionPage key={id} content={Workspace} />;
}

function Workspace({ accessToken }: SessionProps) {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [item, setItem] = useState<StoredResource | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadItem = useCallback(async (signal: AbortSignal) => {
    if (!accessToken || !id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/resources/${id}`, {
        signal,
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await response.json().catch(() => null);
      if (signal.aborted) return;
      if (!response.ok || !data) {
        throw new Error(data?.error ?? "No se pudo cargar el recurso.");
      }
      setItem(data as StoredResource);
    } catch (err) {
      if (!signal.aborted) setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [accessToken, id]);

  useEffect(() => {
    if (editing || !accessToken || !id) return;
    const controller = new AbortController();
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) void loadItem(controller.signal);
    });
    return () => controller.abort();
  }, [accessToken, editing, id, loadItem]);

  async function handleSave(payload: { topic: string; content: AnyResource["contenido"] }) {
    if (!accessToken || !item) return;
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/resources/${item.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ ...payload, updated_at: item.updated_at }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        throw new Error(data?.error ?? "No se pudo guardar los cambios.");
      }
      setItem(data as StoredResource);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!accessToken || !item) return;
    if (!window.confirm(`¿Eliminar "${item.topic}"? Esta acción no se puede deshacer.`)) {
      return;
    }
    try {
      const response = await fetch(`/api/resources/${item.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "No se pudo eliminar el recurso.");
      }
      router.push("/recursos");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar.");
    }
  }

  return (
    <>
      <div className="no-print">
        <Link
          href="/recursos"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver a Mis recursos
        </Link>
      </div>

      {error && <ErrorState message={error} onRetry={() => setError(null)} />}
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-10 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" aria-hidden="true" />
          Cargando recurso…
        </div>
      ) : item ? (
        <>
          {editing && (
            <ResourceEditor
              topic={item.topic}
              resource={
                {
                  tipoRecurso: item.resource_type,
                  contenido: item.content,
                } as AnyResource
              }
              saving={saving}
              onSave={handleSave}
              onCancel={() => setEditing(false)}
            />
          )}
          <ResourceViewer
            accessToken={accessToken}
            resource={
              {
                tipoRecurso: item.resource_type,
                contenido: item.content,
              } as AnyResource
            }
            resourceId={item.id}
            saved={true}
            meta={{
              grade: item.grade,
              area: item.area,
              topic: item.topic,
            }}
            onEdit={() => setEditing((v) => !v)}
            onDelete={handleDelete}
          />
        </>
      ) : null}
    </>
  );
}

export default function RecursoDetallePage() {
  return (
    <Suspense fallback={null}>
      <RecursoDetalleContent />
    </Suspense>
  );
}
