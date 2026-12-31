"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Suspense, useCallback, useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AuthPanel } from "@/components/AuthPanel";
import { ErrorState } from "@/components/ErrorState";
import { ResourceEditor } from "@/components/ResourceEditor";
import { ResourceViewer } from "@/components/ResourceViewer";
import { useAuthSession } from "@/components/useAuthSession";
import type { GenerateResponse, TipoRecurso } from "@/schemas/pedagogicalSchemas";

interface StoredResource {
  id: string;
  resource_type: TipoRecurso;
  grade: number;
  area: string;
  topic: string;
  content: GenerateResponse["contenido"];
}

function RecursoDetalleContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { session, authReady, accessToken, signOut } = useAuthSession();

  const [item, setItem] = useState<StoredResource | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadItem = useCallback(async () => {
    if (!accessToken || !id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/resources/${id}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        throw new Error(data?.error ?? "No se pudo cargar el recurso.");
      }
      setItem(data as StoredResource);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setLoading(false);
    }
  }, [accessToken, id]);

  useEffect(() => {
    if (!accessToken || !id) return;
    Promise.resolve().then(() => loadItem());
  }, [accessToken, id, loadItem]);

  async function handleSave(payload: { topic: string; content: GenerateResponse["contenido"] }) {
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
        body: JSON.stringify(payload),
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
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8">
      <AppHeader email={session?.user.email} onSignOut={signOut} />

      <div className="no-print">
        <Link
          href="/recursos"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver a Mis recursos
        </Link>
      </div>

      {!authReady ? null : !session ? (
        <AuthPanel />
      ) : (
        <>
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
                    } as GenerateResponse
                  }
                  saving={saving}
                  onSave={handleSave}
                  onCancel={() => setEditing(false)}
                />
              )}

              <ResourceViewer
                resource={
                  {
                    tipoRecurso: item.resource_type,
                    contenido: item.content,
                  } as GenerateResponse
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
      )}
    </main>
  );
}

export default function RecursoDetallePage() {
  return (
    <Suspense fallback={null}>
      <RecursoDetalleContent />
    </Suspense>
  );
}
