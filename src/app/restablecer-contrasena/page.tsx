"use client";

import { AppHeader } from "@/components/AppHeader";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";

export default function RestablecerContrasenaPage() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-6">
      <AppHeader />
      <ResetPasswordForm />
    </main>
  );
}
