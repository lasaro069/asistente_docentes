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
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status },
    );
  }
  console.error(`Error no controlado en ${context}:`, error);
  return NextResponse.json(
    { error: "Error interno del servidor.", code: "INTERNAL_ERROR" },
    { status: 500 },
  );
}
