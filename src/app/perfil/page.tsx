"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { AuthPanel } from "@/components/AuthPanel";
import { ErrorState } from "@/components/ErrorState";
import { ProfileForm, type ProfileData } from "@/components/ProfileForm";
import { useAuthSession } from "@/components/useAuthSession";

export default function PerfilPage() {
  const { session, authReady, accessToken, signOut } = useAuthSession();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setLoading(true);
    });
    fetch("/api/profile", {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (!res.ok || !data) throw new Error(data?.error ?? "No se pudo cargar tu perfil.");
        return data as ProfileData;
      })
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Error inesperado.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  async function handleSave(data: ProfileData) {
    if (!accessToken) return;
    setSaving(true);
    setError(null);
    setSavedMessage(null);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      });
      const updated = await response.json().catch(() => null);
      if (!response.ok || !updated) {
        throw new Error(updated?.error ?? "No se pudo actualizar el perfil.");
      }
      setProfile(updated as ProfileData);
      setSavedMessage("Perfil actualizado correctamente.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8">
      <AppHeader email={session?.user.email} onSignOut={signOut} />

      {!authReady ? null : !session ? (
        <AuthPanel />
      ) : (
        <>
          {error && <ErrorState message={error} onRetry={() => setError(null)} />}

          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-10 text-sm text-slate-600">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-600" aria-hidden="true" />
              Cargando perfil…
            </div>
          ) : profile ? (
            <ProfileForm
              initialProfile={profile}
              saving={saving}
              savedMessage={savedMessage}
              onSubmit={handleSave}
            />
          ) : null}
        </>
      )}
    </main>
  );
}
