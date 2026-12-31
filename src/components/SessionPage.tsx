"use client";

import type { ComponentType } from "react";
import { AppHeader } from "./AppHeader";
import { AuthPanel } from "./AuthPanel";
import { useAuthSession } from "./useAuthSession";

export interface SessionProps {
  accessToken: string;
}

export function SessionPage({ content: Content }: { content: ComponentType<SessionProps> }) {
  const { session, authReady, signOut } = useAuthSession();
  return (
    <main className="mx-auto w-full max-w-4xl space-y-6">
      <AppHeader email={session?.user.email} onSignOut={signOut} />
      {authReady && (session ? (
        // Cada identidad posee su propio árbol de estado, incluso si cambia sin recargar.
        <Content key={session.user.id} accessToken={session.access_token} />
      ) : (
        <AuthPanel />
      ))}
    </main>
  );
}
