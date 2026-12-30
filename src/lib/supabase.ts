import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function getConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? { url, key } : null;
}

/**
 * Cliente de servidor para una petición concreta. Si se pasa el access token del usuario,
 * las consultas se ejecutan con su identidad y Row Level Security aplica (auth.uid()).
 * Devuelve null si las variables de entorno no están configuradas.
 */
export function getServerSupabase(accessToken?: string): SupabaseClient | null {
  const config = getConfig();
  if (!config) return null;
  return createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
  });
}

let browserClient: SupabaseClient | null = null;

/** Cliente de navegador con sesión persistente (solo usar en componentes cliente). */
export function getBrowserSupabase(): SupabaseClient | null {
  const config = getConfig();
  if (!config) return null;
  if (!browserClient) {
    browserClient = createClient(config.url, config.key, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }
  return browserClient;
}
