import { saveResource } from "@/services/saveResource";
import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { AppError, toErrorResponse } from "@/lib/errors";
import { checkGenerationQuota } from "@/lib/rateLimit";
import { plannerGenerateRequestSchema } from "@/schemas/plannerSchemas";
import { generateCurricularPlanner } from "@/services/plannerAiService";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser(request);

    await checkGenerationQuota({ supabase, user });

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new AppError("El cuerpo de la solicitud no es JSON válido.", 400, "BAD_REQUEST");
    }

    const input = plannerGenerateRequestSchema.parse(body);
    const result = await generateCurricularPlanner(input);

    const storage = await saveResource({ supabase, user }, input, result, result.topic);
    return NextResponse.json({ ...result, ...storage });
  } catch (error) {
    return toErrorResponse(error, "/api/planners/generate");
  }
}
