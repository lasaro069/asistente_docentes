import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { AppError, toErrorResponse } from "@/lib/errors";
import {
  allDirectExportSchema,
  matchesResourceContext,
  allOutputSchemas,
  type AnyResource,
} from "@/schemas/allResources";
import { generateDocxBuffer } from "@/services/export/docxExporter";
import { buildExportFilename } from "@/services/export/exportMetadata";
import { generatePdfBytes } from "@/services/export/pdfExporter";

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser(request);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new AppError("El cuerpo de la solicitud no es JSON válido.", 400, "BAD_REQUEST");
    }

    const input = allDirectExportSchema.parse(body);
    const validatedContent = allOutputSchemas[input.tipoRecurso].parse(input.contenido);
    if (!matchesResourceContext(validatedContent, input)) {
      throw new AppError("El contenido no coincide con la ficha.", 400, "CONTEXT_MISMATCH");
    }
    const resource = {
      tipoRecurso: input.tipoRecurso,
      contenido: validatedContent,
    } as AnyResource;

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, institution")
      .eq("id", user.id)
      .maybeSingle();

    const metadata = {
      teacherName: profile?.full_name ?? null,
      institution: profile?.institution ?? null,
      grade: input.grado,
      area: input.area,
      topic: input.tema,
    };

    const filename = buildExportFilename(
      input.tipoRecurso,
      input.grado,
      input.tema,
      input.format,
    );

    if (input.format === "docx") {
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
    return toErrorResponse(error, "/api/resources/export");
  }
}
