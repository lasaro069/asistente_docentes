import type { AuthenticatedContext } from "./auth";
import { AppError } from "./errors";

const buckets = new Map<string, number[]>();

/**
 * Límite simple en memoria (por instancia). Devuelve true si la petición se permite.
 * En varias instancias usar GENERATION_QUOTA_STORE=postgres.
 */
export function allowRequest(key: string, max = 10, windowMs = 60_000): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    buckets.set(key, recent);
    return false;
  }
  recent.push(now);
  buckets.set(key, recent);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
  }
  return true;
}

export async function checkGenerationQuota({ supabase, user }: AuthenticatedContext) {
  const store = process.env.GENERATION_QUOTA_STORE ?? "memory";
  let allowed: boolean;
  if (store === "memory") {
    allowed = allowRequest(user.id);
  } else if (store === "postgres") {
    const { data, error } = await supabase.rpc("consume_generation_quota");
    if (error || typeof data !== "boolean") {
      throw new AppError("Cuota no disponible.", 503, "QUOTA_UNAVAILABLE");
    }
    allowed = data;
  } else {
    throw new AppError("Almacén de cuotas no configurado.", 503, "QUOTA_UNAVAILABLE");
  }
  if (!allowed) {
    throw new AppError("Demasiadas solicitudes. Intenta de nuevo en un minuto.", 429, "RATE_LIMITED");
  }
}
