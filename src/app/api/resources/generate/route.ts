import { saveResource } from "@/services/saveResource";
import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { AppError, toErrorResponse } from "@/lib/errors";
import { checkGenerationQuota } from "@/lib/rateLimit";
import { generateRequestSchema } from "@/schemas/pedagogicalSchemas";
import { generatePedagogicalResource } from "@/services/vertexAiService";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    // 1. Autenticación: el usuario se obtiene del token verificado por Supabase, nunca del cuerpo.
    const { supabase, user } = await requireAuthenticatedUser(request);

    // 2. Límite de peticiones por usuario (protege la cuota de Vertex AI)
    await checkGenerationQuota({ supabase, user });

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new AppError("El cuerpo de la solicitud no es JSON válido.", 400, "BAD_REQUEST");
    }

    const input = generateRequestSchema.parse(body);
    const result = await generatePedagogicalResource(input);

    const storage = await saveResource({ supabase, user }, input, result, input.tema);
    return NextResponse.json({ ...result, ...storage });
  } catch (error) {
    return toErrorResponse(error, "/api/resources/generate");
  }
}
