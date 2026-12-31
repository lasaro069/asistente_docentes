"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ErrorState } from "@/components/ErrorState";
import { GeneratorForm } from "@/components/GeneratorForm";
import { LoadingState } from "@/components/LoadingState";
import { ResourceViewer } from "@/components/ResourceViewer";
import { SessionPage, type SessionProps } from "@/components/SessionPage";
import { useGenerateResource } from "@/components/useGenerateResource";

export default function Home() {
  return <SessionPage content={Workspace} />;
}

function Workspace({ accessToken }: SessionProps) {
  const { loading, error, resource, activeType, generate, reset } = useGenerateResource(accessToken);
  const [defaultGrade, setDefaultGrade] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/profile", {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((profile) => {
        if (!cancelled && typeof profile?.default_grade === "number") {
          setDefaultGrade(profile.default_grade);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  return (
    <>
      <GeneratorForm
        loading={loading}
        defaultGrade={defaultGrade}
        onSubmit={generate}
      />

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
            accessToken={accessToken}
            resource={resource}
            resourceId={resource.id}
            saved={resource.saved}
            saveWarning={resource.saveWarning}
            meta={resource.meta}
          />
        </div>
      )}
    </>
  );
}
