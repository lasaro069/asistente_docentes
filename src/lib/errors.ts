import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    message: string,
    public readonly status: number = 500,
    public readonly code: string = "INTERNAL_ERROR",
  ) {
    super(message);
    this.name = "AppError";
  }
}

/** Convierte errores de validación, dominio o inesperados en respuestas JSON uniformes. */
export function toErrorResponse(error: unknown, context: string) {
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    (error as { digest?: string }).digest === "NEXT_PRERENDER_INTERRUPTED"
  ) {
    throw error;
  }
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
  if (error instanceof AppError && error.status < 500) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status },
    );
  }

  const reference = crypto.randomUUID();
  const status = error instanceof AppError ? error.status : 500;
  const code = error instanceof AppError ? error.code : "INTERNAL_ERROR";
  console.error("Fallo de solicitud", { context, code, status, reference });
  const message = status === 502
    ? "La IA no devolvió una respuesta válida. Inténtalo de nuevo."
    : "No se pudo completar la solicitud. Inténtalo de nuevo.";
  return NextResponse.json({ error: message, code, reference }, { status });
}
