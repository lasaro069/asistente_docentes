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
  if (lower.includes("rate limit") || lower.includes("security purposes")) {
    return "Espera unos segundos antes de solicitar otro correo de recuperación.";
  }
  if (lower.includes("invalid")) {
    return "Verifica que el correo electrónico sea válido.";
  }
  return "No se pudo completar la autenticación. Inténtalo de nuevo.";
}

/** Formulario de inicio de sesión, registro y recuperación de contraseña (Supabase Auth). */
export function AuthPanel() {
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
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

    if (mode === "reset") {
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/restablecer-contrasena`
          : undefined;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo,
      });
      setBusy(false);
      if (error) {
        setMessage(translateAuthError(error.message));
      } else {
        setIsSuccess(true);
        setMessage(
          "Si existe una cuenta asociada a este correo, te enviamos un enlace de recuperación. Revisa tu bandeja de entrada y la carpeta de spam.",
        );
      }
      return;
    }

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
    <form
      onSubmit={onSubmit}
      className="mx-auto w-full max-w-md space-y-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-slate-900">
        {mode === "login"
          ? "Iniciar sesión"
          : mode === "signup"
            ? "Crear cuenta docente"
            : "Recuperar contraseña"}
      </h2>

      {mode === "reset" && (
        <p className="text-xs text-slate-600">
          Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
        </p>
      )}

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

      {mode !== "reset" && (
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
      )}

      {message && (
        <p
          id="auth-message"
          role={isSuccess ? "status" : "alert"}
          className={`text-sm ${isSuccess ? "text-emerald-700" : "text-red-600"}`}
        >
          {message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {busy
            ? mode === "reset"
              ? "Enviando…"
              : "Procesando…"
            : mode === "login"
              ? "Entrar"
              : mode === "signup"
                ? "Registrarme"
                : "Enviar enlace de recuperación"}
        </button>

        {mode === "login" && (
          <>
            <button
              type="button"
              onClick={() => {
                setMessage(null);
                setIsSuccess(false);
                setMode("signup");
              }}
              className="text-sm text-indigo-600 underline"
            >
              Crear cuenta
            </button>
            <button
              type="button"
              onClick={() => {
                setMessage(null);
                setIsSuccess(false);
                setMode("reset");
              }}
              className="text-sm text-slate-600 underline hover:text-indigo-600"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </>
        )}

        {mode === "signup" && (
          <button
            type="button"
            onClick={() => {
              setMessage(null);
              setIsSuccess(false);
              setMode("login");
            }}
            className="text-sm text-indigo-600 underline"
          >
            Ya tengo cuenta
          </button>
        )}

        {mode === "reset" && (
          <button
            type="button"
            onClick={() => {
              setMessage(null);
              setIsSuccess(false);
              setMode("login");
            }}
            className="text-sm text-indigo-600 underline"
          >
            Volver a iniciar sesión
          </button>
        )}
      </div>
    </form>
  );
}
