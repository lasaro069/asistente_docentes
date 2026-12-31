"use client";

import type { ComponentType } from "react";
import { AppHeader } from "./AppHeader";
import { AuthPanel } from "./AuthPanel";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { useAuthSession } from "./useAuthSession";

export interface SessionProps {
  accessToken: string;
}

export function SessionPage({ content: Content }: { content: ComponentType<SessionProps> }) {
  const { session, authReady, isRecovery, signOut } = useAuthSession();
  return (
    <main className="mx-auto w-full max-w-4xl space-y-6">
      <AppHeader email={isRecovery ? null : session?.user.email} onSignOut={signOut} />
      {authReady &&
        (isRecovery ? (
          <ResetPasswordForm />
        ) : session ? (
          // Cada identidad posee su propio árbol de estado, incluso si cambia sin recargar.
          <Content key={session.user.id} accessToken={session.access_token} />
        ) : (
          <AuthPanel />
        ))}
    </main>
  );
}
