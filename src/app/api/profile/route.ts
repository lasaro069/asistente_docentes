import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { AppError, toErrorResponse } from "@/lib/errors";
import { profileUpdateSchema } from "@/schemas/pedagogicalSchemas";

export async function GET(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser(request);

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, institution, default_grade, created_at, updated_at")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      throw new AppError("No se pudo cargar el perfil.", 500, "DB_ERROR");
    }
    if (!data) {
      throw new AppError("Perfil no encontrado.", 404, "NOT_FOUND");
    }

    return NextResponse.json(data);
  } catch (error) {
    return toErrorResponse(error, "GET /api/profile");
  }
}

export async function PATCH(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser(request);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new AppError("El cuerpo de la solicitud no es JSON válido.", 400, "BAD_REQUEST");
    }

    const input = profileUpdateSchema.parse(body);

    const { data, error } = await supabase
      .from("profiles")
      .update({
        ...input,
        ...(input.institution === "" ? { institution: null } : {}),
      })
      .eq("id", user.id)
      .select("id, full_name, institution, default_grade, created_at, updated_at")
      .single();

    if (error) {
      throw new AppError("No se pudo actualizar el perfil.", 500, "DB_ERROR");
    }

    return NextResponse.json(data);
  } catch (error) {
    return toErrorResponse(error, "PATCH /api/profile");
  }
}
