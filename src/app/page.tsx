"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AuthPanel } from "@/components/AuthPanel";
import { ErrorState } from "@/components/ErrorState";
import { GeneratorForm } from "@/components/GeneratorForm";
import { LoadingState } from "@/components/LoadingState";
import { ResourceViewer } from "@/components/ResourceViewer";
import { useAuthSession } from "@/components/useAuthSession";
import { useGenerateResource } from "@/components/useGenerateResource";

export default function Home() {
  const { session, authReady, accessToken, signOut } = useAuthSession();
  const { loading, error, resource, activeType, generate, reset } = useGenerateResource();
  const [defaultGrade, setDefaultGrade] = useState<number | null>(null);

  useEffect(() => {
    if (!accessToken) {
      Promise.resolve().then(() => setDefaultGrade(null));
      return;
    }
    let cancelled = false;
    fetch("/api/profile", {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((profile) => {
        if (!cancelled && profile?.default_grade) {
          setDefaultGrade(profile.default_grade);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8">
      <AppHeader email={session?.user.email} onSignOut={signOut} />

      {!authReady ? null : !session ? (
        <AuthPanel />
      ) : (
        <GeneratorForm
          loading={loading}
          defaultGrade={defaultGrade}
          onSubmit={generate}
        />
      )}

      {loading && <LoadingState tipoRecurso={activeType} />}
      {error && <ErrorState message={error} onRetry={reset} />}

      {resource && (
        <div className="space-y-3">
          {resource.id && (
            <div className="no-print flex justify-end">
              <Link
                href={`/recursos/${resource.id}`}
                className="text-sm font-medium text-indigo-600 underline hover:text-indigo-700"
              >
                Abrir en detalle / editar →
              </Link>
            </div>
          )}
          <ResourceViewer
            resource={{
              tipoRecurso: resource.tipoRecurso,
              contenido: resource.contenido,
            } as Parameters<typeof ResourceViewer>[0]["resource"]}
            resourceId={resource.id}
            saved={resource.saved}
            meta={resource.meta}
          />
        </div>
      )}
    </main>
  );
}
