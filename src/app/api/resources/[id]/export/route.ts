import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { AppError, toErrorResponse } from "@/lib/errors";
import {
  matchesResourceContext,
  allOutputSchemas,
  type AnyResource,
  type AnyResourceType,
} from "@/schemas/allResources";
import {
  exportFormatSchema,
  uuidParamSchema,
} from "@/schemas/pedagogicalSchemas";
import { generateDocxBuffer } from "@/services/export/docxExporter";
import { buildExportFilename } from "@/services/export/exportMetadata";
import { generatePdfBytes } from "@/services/export/pdfExporter";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { supabase, user } = await requireAuthenticatedUser(request);
    const { id: rawId } = await context.params;
    const id = uuidParamSchema.parse(rawId);

    const url = new URL(request.url);
    const format = exportFormatSchema.parse(url.searchParams.get("format"));

    const { data: row, error } = await supabase
      .from("pedagogical_resources")
      .select("id, resource_type, grade, area, topic, content, created_at")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new AppError("No se pudo consultar el recurso.", 500, "DB_ERROR");
    }
    if (!row) {
      throw new AppError("Recurso no encontrado.", 404, "NOT_FOUND");
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, institution")
      .eq("id", user.id)
      .maybeSingle();

    const tipoRecurso = row.resource_type as AnyResourceType;
    const validatedContent = allOutputSchemas[tipoRecurso].parse(row.content);
    if (!matchesResourceContext(validatedContent, { grado: row.grade, area: row.area })) {
      throw new AppError("El contenido no coincide con la ficha.", 400, "CONTEXT_MISMATCH");
    }
    const resource = { tipoRecurso, contenido: validatedContent } as AnyResource;

    const metadata = {
      teacherName: profile?.full_name ?? null,
      institution: profile?.institution ?? null,
      generatedAt: row.created_at,
      grade: row.grade,
      area: row.area,
      topic: row.topic,
    };

    const filename = buildExportFilename(tipoRecurso, row.grade, row.topic, format);

    if (format === "docx") {
      const buffer = await generateDocxBuffer(resource, metadata);
      return new NextResponse(new Uint8Array(buffer) as BodyInit, {
        status: 200,
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "private, no-store",
        },
      });
    }

    const pdfBytes = generatePdfBytes(resource, metadata);
    return new NextResponse(pdfBytes as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return toErrorResponse(error, "/api/resources/[id]/export");
  }
}
