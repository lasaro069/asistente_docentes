import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { AppError, toErrorResponse } from "@/lib/errors";
import { allowRequest } from "@/lib/rateLimit";
import { plannerGenerateRequestSchema } from "@/schemas/plannerSchemas";
import { generateCurricularPlanner } from "@/services/plannerAiService";

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser(request);

    if (!allowRequest(user.id)) {
      throw new AppError(
        "Demasiadas solicitudes. Intenta de nuevo en un minuto.",
        429,
        "RATE_LIMITED",
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new AppError("El cuerpo de la solicitud no es JSON válido.", 400, "BAD_REQUEST");
    }

    const input = plannerGenerateRequestSchema.parse(body);
    const result = await generateCurricularPlanner(input);

    let saved = false;
    let resourceId: string | null = null;
    let createdAt: string | null = null;
    let saveWarning: string | null = null;

    const { data: inserted, error } = await supabase
      .from("pedagogical_resources")
      .insert({
        profile_id: user.id,
        resource_type: result.tipoRecurso,
        grade: input.grado,
        area: input.area,
        topic: result.topic,
        content: result.contenido,
      })
      .select("id, created_at")
      .single();

    if (error) {
      console.error("No se pudo guardar el planeador:", error.message);
      const lower = error.message.toLowerCase();
      saveWarning = lower.includes("grade")
        ? "No se guardó en la biblioteca porque falta aplicar la migración 004_add_preschool_support.sql en Supabase. Puedes exportarlo ahora mismo."
        : lower.includes("resource_type")
          ? "No se guardó en la biblioteca porque falta aplicar la migración 003_add_planner_resource_types.sql en Supabase. Puedes exportarlo ahora mismo."
          : "El planeador se generó correctamente, pero no pudo guardarse en la biblioteca. Puedes exportarlo ahora mismo.";
    } else if (inserted) {
      saved = true;
      resourceId = inserted.id;
      createdAt = inserted.created_at;
    }

    return NextResponse.json({
      id: resourceId,
      createdAt,
      tipoRecurso: result.tipoRecurso,
      contenido: result.contenido,
      topic: result.topic,
      saved,
      saveWarning,
    });
  } catch (error) {
    return toErrorResponse(error, "/api/planners/generate");
  }
}
