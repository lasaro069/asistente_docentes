"use client";

import { BookOpen } from "lucide-react";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { AuthPanel } from "@/components/AuthPanel";
import { getBrowserSupabase } from "@/lib/supabase";
import { ErrorState } from "@/components/ErrorState";
import { GeneratorForm } from "@/components/GeneratorForm";
import { LoadingState } from "@/components/LoadingState";
import { PlaneacionViewer } from "@/components/PlaneacionViewer";
import { useGenerateResource } from "@/components/useGenerateResource";

export default function Home() {
  const { loading, error, planeacion, generate, reset } = useGenerateResource();
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) {
      Promise.resolve().then(() => setAuthReady(true));
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10">
      <header className="flex items-center gap-3">
        <BookOpen className="h-8 w-8 text-indigo-600" aria-hidden="true" />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Asistente Pedagógico</h1>
          <p className="text-sm text-slate-600">
            Planeaciones de clase para primaria (1.° a 5.°) alineadas a los DBA.
          </p>
        </div>
      </header>

      {!authReady ? null : !session ? (
        <AuthPanel />
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>{session.user.email}</span>
            <button
              type="button"
              onClick={() => getBrowserSupabase()?.auth.signOut()}
              className="text-indigo-600 underline"
            >
              Cerrar sesión
            </button>
          </div>
          <GeneratorForm loading={loading} onSubmit={generate} />
        </>
      )}

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={reset} />}
      {planeacion && <PlaneacionViewer planeacion={planeacion} />}
    </main>
  );
}
