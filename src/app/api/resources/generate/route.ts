import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "@/lib/errors";
import { allowRequest } from "@/lib/rateLimit";
import { getServerSupabase } from "@/lib/supabase";
import { generateRequestSchema } from "@/schemas/pedagogicalSchemas";
import { generatePedagogicalResource } from "@/services/vertexAiService";

function errorResponse(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Datos de entrada inválidos.",
        code: "VALIDATION_ERROR",
        details: error.issues.map((i) => ({ campo: i.path.join("."), mensaje: i.message })),
      },
      { status: 400 },
    );
  }
  if (error instanceof AppError) {
    return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
  }
  console.error("Error no controlado en /api/resources/generate:", error);
  return NextResponse.json(
    { error: "Error interno del servidor.", code: "INTERNAL_ERROR" },
    { status: 500 },
  );
}

export async function POST(request: Request) {
  try {
    // 1. Autenticación: el usuario se obtiene del token verificado por Supabase, nunca del cuerpo.
    const token = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) throw new AppError("Debes iniciar sesión.", 401, "UNAUTHORIZED");

    const supabase = getServerSupabase(token);
    if (!supabase) throw new AppError("Servicio de autenticación no configurado.", 503, "AUTH_UNAVAILABLE");

    const { data: userData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !userData.user) {
      throw new AppError("Sesión inválida o expirada.", 401, "UNAUTHORIZED");
    }
    const userId = userData.user.id;

    // 2. Límite de peticiones por usuario (protege la cuota de Vertex AI)
    if (!allowRequest(userId)) {
      throw new AppError("Demasiadas solicitudes. Intenta de nuevo en un minuto.", 429, "RATE_LIMITED");
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new AppError("El cuerpo de la solicitud no es JSON válido.", 400, "BAD_REQUEST");
    }

    const input = generateRequestSchema.parse(body);
    const result = await generatePedagogicalResource(input);

    let saved = false;
    {
      const { error } = await supabase.from("pedagogical_resources").insert({
        profile_id: userId,
        resource_type: input.tipoRecurso,
        grade: input.grado,
        area: input.area,
        topic: input.tema,
        content: result.contenido,
      });
      if (error) console.error("No se pudo guardar el recurso:", error.message);
      else saved = true;
    }

    return NextResponse.json({ ...result, saved });
  } catch (error) {
    return errorResponse(error);
  }
}
