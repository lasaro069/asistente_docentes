import type { SupabaseClient, User } from "@supabase/supabase-js";
import { AppError } from "@/lib/errors";
import { getServerSupabase } from "@/lib/supabase";

export interface AuthenticatedContext {
  supabase: SupabaseClient;
  user: User;
}

/**
 * Extrae y valida el Bearer token del encabezado Authorization mediante Supabase Auth.
 */
export async function requireAuthenticatedUser(
  request: Request,
): Promise<AuthenticatedContext> {
  const token = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    throw new AppError("Debes iniciar sesión.", 401, "UNAUTHORIZED");
  }

  const supabase = getServerSupabase(token);
  if (!supabase) {
    throw new AppError("Servicio de autenticación no configurado.", 503, "AUTH_UNAVAILABLE");
  }

  const { data: userData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !userData.user) {
    throw new AppError("Sesión inválida o expirada.", 401, "UNAUTHORIZED");
  }

  return { supabase, user: userData.user };
}
