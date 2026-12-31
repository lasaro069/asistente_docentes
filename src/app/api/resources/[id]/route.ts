import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { AppError, toErrorResponse } from "@/lib/errors";
import { allOutputSchemas, type AnyResourceType } from "@/schemas/allResources";
import {
  updateResourceSchema,
  uuidParamSchema,
} from "@/schemas/pedagogicalSchemas";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { supabase } = await requireAuthenticatedUser(request);
    const { id: rawId } = await context.params;
    const id = uuidParamSchema.parse(rawId);

    const { data, error } = await supabase
      .from("pedagogical_resources")
      .select("id, resource_type, grade, area, topic, content, created_at, updated_at")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new AppError(`No se pudo consultar el recurso: ${error.message}`, 500, "DB_ERROR");
    }
    if (!data) {
      throw new AppError("Recurso no encontrado.", 404, "NOT_FOUND");
    }

    return NextResponse.json(data);
  } catch (error) {
    return toErrorResponse(error, "GET /api/resources/[id]");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { supabase } = await requireAuthenticatedUser(request);
    const { id: rawId } = await context.params;
    const id = uuidParamSchema.parse(rawId);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new AppError("El cuerpo de la solicitud no es JSON válido.", 400, "BAD_REQUEST");
    }

    const input = updateResourceSchema.parse(body);

    const { data: existing, error: fetchError } = await supabase
      .from("pedagogical_resources")
      .select("id, resource_type")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) {
      throw new AppError(`No se pudo consultar el recurso: ${fetchError.message}`, 500, "DB_ERROR");
    }
    if (!existing) {
      throw new AppError("Recurso no encontrado.", 404, "NOT_FOUND");
    }

    const updates: Record<string, unknown> = {};
    if (input.topic !== undefined) updates.topic = input.topic;
    if (input.content !== undefined) {
      const schema = allOutputSchemas[existing.resource_type as AnyResourceType];
      updates.content = schema.parse(input.content);
    }

    const { data: updated, error: updateError } = await supabase
      .from("pedagogical_resources")
      .update(updates)
      .eq("id", id)
      .select("id, resource_type, grade, area, topic, content, created_at, updated_at")
      .single();

    if (updateError) {
      throw new AppError(`No se pudo actualizar el recurso: ${updateError.message}`, 500, "DB_ERROR");
    }

    return NextResponse.json(updated);
  } catch (error) {
    return toErrorResponse(error, "PATCH /api/resources/[id]");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { supabase } = await requireAuthenticatedUser(request);
    const { id: rawId } = await context.params;
    const id = uuidParamSchema.parse(rawId);

    const { data, error } = await supabase
      .from("pedagogical_resources")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      throw new AppError(`No se pudo eliminar el recurso: ${error.message}`, 500, "DB_ERROR");
    }
    if (!data) {
      throw new AppError("Recurso no encontrado.", 404, "NOT_FOUND");
    }

    return NextResponse.json({ deleted: true, id: data.id });
  } catch (error) {
    return toErrorResponse(error, "DELETE /api/resources/[id]");
  }
}
