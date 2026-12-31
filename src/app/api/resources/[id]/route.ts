import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { AppError, toErrorResponse } from "@/lib/errors";
import { matchesResourceContext, allOutputSchemas, type AnyResourceType } from "@/schemas/allResources";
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
      throw new AppError("No se pudo consultar el recurso.", 500, "DB_ERROR");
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
      .select("id, resource_type, grade, area")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) {
      throw new AppError("No se pudo consultar el recurso.", 500, "DB_ERROR");
    }
    if (!existing) {
      throw new AppError("Recurso no encontrado.", 404, "NOT_FOUND");
    }

    const updates: Record<string, unknown> = {};
    if (input.topic !== undefined) updates.topic = input.topic;
    if (input.content !== undefined) {
      const schema = allOutputSchemas[existing.resource_type as AnyResourceType];
      const content = schema.parse(input.content);
      if (!matchesResourceContext(content, { grado: existing.grade, area: existing.area })) {
        throw new AppError("El contenido no coincide con el grado y el área guardados.", 400, "CONTEXT_MISMATCH");
      }
      updates.content = content;
    }

    const { data: updated, error: updateError } = await supabase
      .from("pedagogical_resources")
      .update(updates)
      .eq("id", id)
      .eq("updated_at", input.updated_at)
      .select("id, resource_type, grade, area, topic, content, created_at, updated_at")
      .maybeSingle();

    if (updateError) {
      throw new AppError("No se pudo actualizar el recurso.", 500, "DB_ERROR");
    }

    if (!updated) {
      throw new AppError(
        "El recurso cambió o ya no existe. Copia tus cambios y recarga antes de volver a editar.",
        409,
        "VERSION_CONFLICT",
      );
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
      throw new AppError("No se pudo eliminar el recurso.", 500, "DB_ERROR");
    }
    if (!data) {
      throw new AppError("Recurso no encontrado.", 404, "NOT_FOUND");
    }

    return NextResponse.json({ deleted: true, id: data.id });
  } catch (error) {
    return toErrorResponse(error, "DELETE /api/resources/[id]");
  }
}
