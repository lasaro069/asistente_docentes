"use client";

import { useState, type FormEvent } from "react";
import { getBrowserSupabase } from "@/lib/supabase";

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Correo o contraseña incorrectos.";
  }
  if (lower.includes("email not confirmed")) {
    return "Debes confirmar tu correo electrónico antes de iniciar sesión.";
  }
  if (lower.includes("user already registered")) {
    return "Ya existe una cuenta registrada con este correo.";
  }
  if (lower.includes("password should be at least")) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }
  return "No se pudo completar la autenticación. Inténtalo de nuevo.";
}

/** Formulario de inicio de sesión / registro con correo y contraseña (Supabase Auth). */
export function AuthPanel() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setIsSuccess(false);
      setMessage("Supabase no está configurado.");
      return;
    }
    setBusy(true);
    setMessage(null);
    setIsSuccess(false);

    const trimmedName = fullName.trim();
    const { data, error } =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: trimmedName ? { data: { full_name: trimmedName } } : undefined,
          });

    setBusy(false);
    if (error) {
      setMessage(translateAuthError(error.message));
    } else if (mode === "signup" && !data.session) {
      setIsSuccess(true);
      setMessage("Revisa tu correo para confirmar la cuenta y luego inicia sesión.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">
        {mode === "login" ? "Iniciar sesión" : "Crear cuenta docente"}
      </h2>

      {mode === "signup" && (
        <label className="block text-sm font-medium text-slate-800">
          Nombre completo (opcional)
          <input
            aria-describedby={message ? "auth-message" : undefined}
            type="text"
            minLength={2}
            maxLength={150}
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </label>
      )}

      <label className="block text-sm font-medium text-slate-800">
        Correo electrónico
        <input
          aria-describedby={message ? "auth-message" : undefined}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
        />
      </label>
      <label className="block text-sm font-medium text-slate-800">
        Contraseña (mínimo 8 caracteres)
        <input
          aria-describedby={message ? "auth-message" : undefined}
          type="password"
          required
          minLength={8}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
        />
      </label>

      {message && (
        <p id="auth-message" role={isSuccess ? "status" : "alert"} className={`text-sm ${isSuccess ? "text-emerald-700" : "text-red-600"}`}>{message}</p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {busy ? "Procesando…" : mode === "login" ? "Entrar" : "Registrarme"}
        </button>
        <button
          type="button"
          onClick={() => {
            setMessage(null);
            setIsSuccess(false);
            setMode(mode === "login" ? "signup" : "login");
          }}
          className="text-sm text-indigo-600 underline"
        >
          {mode === "login" ? "Crear cuenta" : "Ya tengo cuenta"}
        </button>
      </div>
    </form>
  );
}
