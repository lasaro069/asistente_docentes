import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { AppError, toErrorResponse } from "@/lib/errors";
import { allResourceListQuerySchema } from "@/schemas/allResources";

export async function GET(request: Request) {
  try {
    const { supabase } = await requireAuthenticatedUser(request);
    const { searchParams } = new URL(request.url);

    const query = allResourceListQuerySchema.parse({
      tipoRecurso: searchParams.get("tipoRecurso") || undefined,
      grado: searchParams.get("grado") || undefined,
      area: searchParams.get("area") || undefined,
      q: searchParams.get("q") || undefined,
      page: searchParams.get("page") || undefined,
      pageSize: searchParams.get("pageSize") || undefined,
    });

    const from = (query.page - 1) * query.pageSize;
    const to = from + query.pageSize - 1;

    let dbQuery = supabase
      .from("pedagogical_resources")
      .select("id, resource_type, grade, area, topic, created_at, updated_at", {
        count: "exact",
      })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, to);

    if (query.tipoRecurso) dbQuery = dbQuery.eq("resource_type", query.tipoRecurso);
    if (query.grado !== undefined) dbQuery = dbQuery.eq("grade", query.grado);
    if (query.area) dbQuery = dbQuery.eq("area", query.area);
    if (query.q) {
      const escaped = query.q.replace(/[\\%_]/g, "\\$&");
      dbQuery = dbQuery.ilike("topic", `%${escaped}%`);
    }

    const { data, count, error } = await dbQuery;
    if (error?.code === "PGRST103" && query.page > 1) {
      throw new AppError("Página fuera del rango disponible.", 416, "PAGE_OUT_OF_RANGE");
    }
    if (error) {
      throw new AppError("No se pudo listar los recursos.", 500, "DB_ERROR");
    }

    return NextResponse.json({
      items: data ?? [],
      total: count ?? 0,
      page: query.page,
      pageSize: query.pageSize,
    });
  } catch (error) {
    return toErrorResponse(error, "GET /api/resources");
  }
}
