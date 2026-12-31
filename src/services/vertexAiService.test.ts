import { describe, expect, it } from "vitest";
import { AppError } from "@/lib/errors";
import { parseGcpServiceAccountCredentials } from "./vertexAiService";

describe("parseGcpServiceAccountCredentials", () => {
  it("parsea JSON crudo válido y normaliza saltos de línea en private_key", () => {
    const raw = JSON.stringify({
      type: "service_account",
      client_email: "bot@proyecto.iam.gserviceaccount.com",
      private_key: "-----BEGIN PRIVATE KEY-----\\nABC\\n-----END PRIVATE KEY-----\\n",
    });
    const creds = parseGcpServiceAccountCredentials(raw);
    expect(creds.client_email).toBe("bot@proyecto.iam.gserviceaccount.com");
    expect(creds.private_key).toContain("\nABC\n");
  });

  it("parsea credenciales codificadas en Base64", () => {
    const json = JSON.stringify({
      client_email: "bot@proyecto.iam.gserviceaccount.com",
      private_key: "-----BEGIN PRIVATE KEY-----\nXYZ\n-----END PRIVATE KEY-----\n",
    });
    const base64 = Buffer.from(json, "utf8").toString("base64");
    const creds = parseGcpServiceAccountCredentials(base64);
    expect(creds.client_email).toBe("bot@proyecto.iam.gserviceaccount.com");
    expect(creds.private_key).toContain("\nXYZ\n");
  });

  it("lanza AppError CONFIG_ERROR (500) ante contenido inválido o incompleto", () => {
    expect(() => parseGcpServiceAccountCredentials("")).toThrowError(AppError);
    expect(() => parseGcpServiceAccountCredentials("no-es-json")).toThrowError(AppError);
    try {
      parseGcpServiceAccountCredentials(JSON.stringify({ client_email: "solo@correo.com" }));
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect((error as AppError).status).toBe(500);
      expect((error as AppError).code).toBe("CONFIG_ERROR");
    }
  });
});
