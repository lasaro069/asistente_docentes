# Asistente Pedagógico para Docentes de Primaria (MVP v1.0)

Aplicación web Full-Stack para docentes de educación inicial, preescolar (Prejardín, Jardín y Transición) y básica primaria en Colombia (grados 1.° a 5.°), alineada a los referentes oficiales del Ministerio de Educación Nacional (**Bases Curriculares**, **DBA**, **Estándares Básicos de Competencias** y **Documentos 20–25**).

## Capacidades principales

- **Generación con IA estructurada (Vertex AI):**
  - **Materiales de aula (`/`):** talleres y guías imprimibles (o experiencias lúdicas para preescolar), rúbricas de evaluación (*Superior, Alto, Básico, Bajo* — Decreto 1290 / SIEE en primaria), seguimiento cualitativo al desarrollo integral (Documento 25 MEN en preescolar) y adaptaciones DUA / PIAR con material reciclable o de bajo costo.
  - **Planeadores curriculares (`/planeadores` y `/api/planners/generate`):** generación diaria, semanal, mensual y anual con proyección de calendario escolar colombiano (40 semanas lectivas, descuento automático de Semana Santa, mitad de año y receso de octubre).
- **Biblioteca personal del docente:** historial persistente en PostgreSQL (Supabase) con Row Level Security, filtros por tipo/grado/área, búsqueda por tema, edición controlada y eliminación.
- **Exportación lista para el aula:** descarga en **PDF**, **DOCX** e impresión directa desde el navegador (`@media print`).
- **Perfil docente:** nombre completo, institución educativa y grado predeterminado integrados en los encabezados de exportación y en el generador.

## Stack tecnológico

- **Framework:** Next.js 16 (`App Router`, `output: "standalone"`, `cacheComponents: true`), React 19, TypeScript y Tailwind CSS v4.
- **IA:** Google Vertex AI (`@google-cloud/vertexai`) con `gemini-3.8-flash` (endpoint `global` por defecto) y Structured Outputs.
- **Validación:** Zod para entradas de API, consultas, perfil y esquemas de salida de la IA.
- **Base de datos y Auth:** Supabase (PostgreSQL + RLS + Supabase Auth).
- **Exportación:** `docx`, `jspdf` y `jspdf-autotable`.
- **Pruebas:** Vitest.

## Configuración local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```
2. **Variables de entorno:** copia `.env.example` a `.env.local` y completa:
   - `GCP_PROJECT_ID`
   - `GCP_LOCATION` (recomendado `global` para `gemini-3.8-flash`)
   - `GOOGLE_APPLICATION_CREDENTIALS` (ruta al JSON de cuenta de servicio con rol `roles/aiplatform.user`)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. **Migraciones en Supabase:** ejecuta en orden los scripts de `supabase/migrations/`:
   - `001_initial_schema.sql`
   - `002_auth_profile_trigger.sql`
   - `003_add_planner_resource_types.sql`
   - `004_add_preschool_support.sql`
4. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```

## Scripts disponibles

- `npm run dev` — Servidor de desarrollo.
- `npm run lint` — Verificación de ESLint.
- `npm test` — Suite de pruebas unitarias e integración con Vitest.
- `npm run build` — Compilación de producción (`standalone`).

## Despliegue en Google Cloud Run

El repositorio incluye `Dockerfile` y `.dockerignore` listos para Cloud Run, además del endpoint `GET /api/health`.

```bash
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL="https://tu-proyecto.supabase.co" \
  --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY="tu-anon-key" \
  -t asistente-docentes .
```

> **Nota de escalado:** El límite de peticiones (`src/lib/rateLimit.ts`) opera en memoria por instancia. Si despliegas en Cloud Run con múltiples instancias simultáneas (`max-instances > 1`), se recomienda migrarlo a un almacén compartido como Redis o Cloud Memorystore.
