# Asistente Pedagógico para Docentes de Primaria (hito MVP v1.0)

Aplicación web Full-Stack para docentes de educación inicial, preescolar (Prejardín, Jardín y Transición) y básica primaria en Colombia (grados 1.° a 5.°), alineada a los referentes oficiales del Ministerio de Educación Nacional (**Bases Curriculares**, **DBA**, **Estándares Básicos de Competencias** y **Documentos 20–25**).

## Capacidades principales

- **Generación con IA estructurada (Vertex AI):**
  - **Materiales de aula (`/`):** planeaciones de clase en cinco fases, talleres y guías imprimibles (o experiencias lúdicas para preescolar), rúbricas de evaluación (*Superior, Alto, Básico, Bajo* — Decreto 1290 / SIEE en primaria), seguimiento cualitativo al desarrollo integral (Documento 25 MEN en preescolar) y adaptaciones DUA / PIAR con material reciclable o de bajo costo.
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
   - `005_backfill_missing_profiles.sql`
   - `006_generation_quota.sql`
4. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```

## Scripts disponibles

- `npm run dev` — Servidor de desarrollo.
- `npm run lint` — Verificación de ESLint.
- `npm test` — Suite de pruebas unitarias e integración con Vitest.
- `npm run build` — Compilación de producción (`standalone`).

## Despliegue en Vercel

1. Configura en Vercel las variables de entorno de servidor y cliente:
   - `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GCP_PROJECT_ID`, `GCP_LOCATION` (`global` recomendado) y `GCP_SERVICE_ACCOUNT_JSON` (JSON crudo o Base64 de la cuenta de servicio con rol `roles/aiplatform.user`)
   - *(Opcional)* `VERTEX_AI_MODEL` (`gemini-3.8-flash`)
2. En Supabase (**Authentication → URL Configuration**), agrega tu dominio de producción y `https://tu-dominio.vercel.app/restablecer-contrasena` en **Redirect URLs**.

## Despliegue en Google Cloud Run

El repositorio incluye `Dockerfile` y `.dockerignore` listos para Cloud Run, además del endpoint `GET /api/health`.

```bash
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL="https://tu-proyecto.supabase.co" \
  --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY="tu-anon-key" \
  -t asistente-docentes .
```

## Versión y operación

La versión técnica es **0.1.0** según package.json y package-lock.json. MVP v1.0 identifica el alcance funcional. El modelo predeterminado es gemini-3.8-flash. VERTEX_AI_MODEL permite elegir el modelo del entorno. Registrar la revisión Git, el modelo efectivo, el digest y la comprobación de firma con la imagen de cada entrega.

Ambos generadores comparten 10 solicitudes por usuario en una ventana móvil de 60 segundos. Por defecto GENERATION_QUOTA_STORE=memory limita por proceso. En instalaciones con varias réplicas aplicar primero la migración 006 y configurar GENERATION_QUOTA_STORE=postgres en todas las instancias. La RPC usa auth.uid() y falla con HTTP 503 si el almacén no está disponible. Las solicitudes que superan la cuota devuelven 429.

PATCH de perfil conserva los campos opcionales omitidos. Enviar null para borrar una preferencia. PATCH de recursos exige el updated_at exacto devuelto por GET, además de topic o content. Si devuelve 409, copiar el borrador, recargar y conciliar los cambios antes de volver a guardar.

## Pruebas de base de datos

Ejecutar únicamente en una base local vacía y desechable con PostgreSQL y pgcrypto. Usar psql con -X y -f supabase/tests/auditoria_v001.sql. El script simula auth.users y auth.uid(), ejecuta las migraciones y revierte la transacción. No ejecutarlo sobre una instalación de Supabase.
