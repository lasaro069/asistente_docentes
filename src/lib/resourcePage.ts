import type { ResourceListItem } from "@/components/ResourceList";

interface PageHandlers {
  redirect: (page: number) => void;
  success: (items: ResourceListItem[], total: number) => void;
  failure: (message: string) => void;
}

export async function requestPage(
  params: URLSearchParams,
  token: string,
  signal: AbortSignal,
  handlers: PageHandlers,
) {
  const page = Number(params.get("page"));
  const size = Number(params.get("pageSize"));
  try {
    const response = await fetch("/api/resources?" + params, {
      headers: { Authorization: "Bearer " + token },
      signal,
    });
    const data = await response.json().catch(() => null);
    if (signal.aborted) return;
    if (response.status === 416 && page > 1) {
      handlers.redirect(page - 1);
      return;
    }
    if (!response.ok || !data) {
      throw new Error(data?.error ?? "No se pudieron cargar tus recursos.");
    }
    const last = Math.max(1, Math.ceil(data.total / size));
    if (page > last) {
      handlers.redirect(last);
      return;
    }
    handlers.success(data.items, data.total);
  } catch (error) {
    if (!signal.aborted) {
      handlers.failure(error instanceof Error ? error.message : "Error al cargar recursos.");
    }
  }
}
