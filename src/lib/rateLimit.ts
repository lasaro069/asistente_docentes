const buckets = new Map<string, number[]>();

/**
 * Límite simple en memoria (por instancia). Devuelve true si la petición se permite.
 * Para varias instancias de Cloud Run usa un almacén compartido (Redis, etc.).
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
