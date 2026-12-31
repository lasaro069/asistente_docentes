import type { AuthenticatedContext } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { matchesResourceContext, type AnyResource } from "@/schemas/allResources";

export async function saveResource(
  { supabase, user }: AuthenticatedContext,
  input: { grado: number; area: string; duracionMinutos: number },
  result: AnyResource,
  topic: string,
) {
  const content = result.contenido;
  if (!matchesResourceContext(content, input)) {
    throw new AppError("El contenido generado no coincide con la solicitud.", 502, "AI_CONTEXT_MISMATCH");
  }

  const { data, error } = await supabase
    .from("pedagogical_resources")
    .insert({
      profile_id: user.id,
      resource_type: result.tipoRecurso,
      grade: input.grado,
      area: input.area,
      topic,
      content,
    })
    .select("id, created_at")
    .single();

  if (error || !data?.id) {
    const reference = crypto.randomUUID();
    const reason = error?.code === "23514" ? "CONSTRAINT" : "SAVE_FAILED";
    console.error("Guardado incompleto", { reference, reason });
    return {
      saved: false,
      id: null,
      createdAt: null,
      saveWarning: "No se guardó en la biblioteca. Exporta el documento antes de salir. Referencia " + reference,
    };
  }
  return { saved: true, id: data.id, createdAt: data.created_at, saveWarning: null };
}
