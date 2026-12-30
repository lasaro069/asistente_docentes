# Instructivo de Ejecución — Fase 2: Asistente Pedagógico para Docentes de Primaria (MVP v1.0)

Este documento describe paso a paso las acciones técnicas para completar la **Fase 2** del proyecto **Asistente Pedagógico para Docentes de Primaria**, tomando como base lo construido en la Fase 1 y cerrando todos los objetivos funcionales y de calidad definidos en [SPEC.md](./SPEC.md).

---

## 1. Contexto de Partida (Estado tras la Fase 1)

Antes de iniciar la Fase 2, el repositorio ya cuenta con la siguiente base operativa:

- **Framework y despliegue:** Next.js `16.5.3` (App Router, React 19, TypeScript, Tailwind CSS v4), configurado con `output: "standalone"`, `serverExternalPackages: ["@google-cloud/vertexai"]`, `cacheComponents: true` y `partialPrefetching: true` en [next.config.ts](./next.config.ts), además de [Dockerfile](./Dockerfile) y [.dockerignore](./.dockerignore) listos para Google Cloud Run.
- **Base de datos y seguridad (Supabase):**
  - [supabase/migrations/001_initial_schema.sql](./supabase/migrations/001_initial_schema.sql): define las tablas `public.profiles` y `public.pedagogical_resources`, restricciones de grado (`1` a `5`) y tipo de recurso (`planeacion`, `taller`, `rubrica`, `dua`), índices (incluyendo GIN sobre `content`), triggers `updated_at` y políticas Row Level Security (RLS).
  - [supabase/migrations/002_auth_profile_trigger.sql](./supabase/migrations/002_auth_profile_trigger.sql): crea automáticamente la fila en `public.profiles` cuando se registra un usuario en `auth.users`.
  - [src/lib/supabase.ts](./src/lib/supabase.ts): expone `getServerSupabase(accessToken)` y `getBrowserSupabase()`.
- **IA y validación:**
  - [src/schemas/pedagogicalSchemas.ts](./src/schemas/pedagogicalSchemas.ts): esquemas Zod de entrada (`generateRequestSchema`) y de salida (`planeacionSchema`, `tallerSchema`, `rubricaSchema`, `duaSchema`) para los **4 tipos de recurso**.
  - [src/services/vertexAiService.ts](./src/services/vertexAiService.ts): integración con `@google-cloud/vertexai` (`gemini-2.5-flash`) usando Structured Outputs (`responseMimeType: "application/json"` y `responseSchema`) ya preparada para los 4 tipos de recurso.
  - [src/app/api/resources/generate/route.ts](./src/app/api/resources/generate/route.ts): endpoint `POST /api/resources/generate` con autenticación Bearer vía Supabase, límite de peticiones en memoria ([src/lib/rateLimit.ts](./src/lib/rateLimit.ts)) y guardado en `pedagogical_resources`.
- **Interfaz inicial:**
  - [src/app/page.tsx](./src/app/page.tsx), [src/components/AuthPanel.tsx](./src/components/AuthPanel.tsx), [src/components/GeneratorForm.tsx](./src/components/GeneratorForm.tsx), [src/components/PlaneacionViewer.tsx](./src/components/PlaneacionViewer.tsx), [src/components/LoadingState.tsx](./src/components/LoadingState.tsx), [src/components/ErrorState.tsx](./src/components/ErrorState.tsx) y [src/components/useGenerateResource.ts](./src/components/useGenerateResource.ts). Actualmente la UI solo genera y visualiza el tipo `planeacion`.

### Alcance de la Fase 2 (para cerrar el MVP v1.0)
1. **Saneamiento de Fase 1 y utilidades compartidas:** corregir problemas de codificación UTF-8, retornar el `id` del recurso guardado y extraer helpers reutilizables de autenticación y errores.
2. **Soporte completo en UI para los 4 tipos de recursos:** habilitar `planeacion`, `taller`, `rubrica` y `dua` en el formulario y crear visores dedicados.
3. **Exportación a PDF y DOCX (+ vista de impresión):** generación de documentos descargables y formateados para aula.
4. **Biblioteca / Historial del docente (CRUD completo):** listar, filtrar, buscar, ver detalle, editar y eliminar recursos guardados.
5. **Perfil del docente y mejoras de autenticación:** edición de nombre, institución y grado predeterminado, más registro con nombre completo y mensajes de error claros.
6. **Calidad, seguridad, pruebas automatizadas y preparación para Cloud Run:** endpoint `/api/health`, suite de pruebas con Vitest y actualización de [README.md](./README.md).

---

## 2. Prerrequisitos y Preparación (Paso 0)

Ejecuta estas acciones antes de escribir código nuevo:

1. **Respaldar la Fase 1 y crear rama de trabajo:**
   - Verifica el estado del repositorio con `git status`.
   - Realiza un commit limpio de los archivos de Fase 1 en la rama actual (`primerosPasos`).
   - Crea y cambia a una nueva rama para la Fase 2:
     ```powershell
     git checkout -b fase-2-mvp
     ```
2. **Verificar variables de entorno y migraciones:**
   - Confirma que `.env.local` contenga todas las variables documentadas en [.env.example](./.env.example): `GCP_PROJECT_ID`, `GCP_LOCATION`, `GOOGLE_APPLICATION_CREDENTIALS`, `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Confirma en el panel de Supabase (SQL Editor o historial de migraciones) que tanto `001_initial_schema.sql` como `002_auth_profile_trigger.sql` estén aplicadas.
3. **Consultar las guías locales de Next.js 16:**
   - Según [AGENTS.md](./AGENTS.md), esta versión de Next.js tiene cambios respecto a versiones anteriores (`params` asíncronos `Promise<{ id: string }>` en Route Handlers y páginas dinámicas, y comportamiento de `cacheComponents: true`).
   - Revisa `node_modules/next/dist/docs/app/getting-started/route-handlers.md` y las guías relevantes en `node_modules/next/dist/docs/` antes de implementar nuevas rutas.
4. **Verificar línea base de compilación:**
   ```powershell
   npm run lint
   npm run build
   ```
   Asegúrate de que ambos comandos finalicen sin errores antes de comenzar.

---

## 3. Pasos de Implementación

### Paso 1: Saneamiento de Fase 1 y utilidades compartidas de API

**Objetivo:** Corregir defectos menores heredados de Fase 1 y evitar duplicación de lógica de autenticación y manejo de errores en los nuevos endpoints.

**Archivos a modificar / crear:**
- Modificar: `src/schemas/pedagogicalSchemas.ts`
- Modificar: `supabase/migrations/001_initial_schema.sql`
- Crear: `src/lib/auth.ts`
- Modificar: `src/lib/errors.ts`
- Modificar: `src/app/api/resources/generate/route.ts`
- Modificar: `src/components/LoadingState.tsx`

**Acciones detalladas:**
1. **Corregir codificación UTF-8 (mojibake):**
   - En [src/schemas/pedagogicalSchemas.ts](./src/schemas/pedagogicalSchemas.ts), corrige los textos mal codificados en `AREAS` y en los mensajes de validación:
     - `"Matemáticas"`, `"Inglés"`, `"Educación Artística"`, `"Educación Física"`, `"Ética y Valores"`.
     - Comentario JSDoc (`generación`) y mensajes (`"El grado mínimo es 1"`, `"El grado máximo es 5"`).
   - En [supabase/migrations/001_initial_schema.sql](./supabase/migrations/001_initial_schema.sql), corrige el comentario de la línea 1 (`Pedagógico`).
   - Si ya generaste registros de prueba en Supabase durante la Fase 1 con áreas mal codificadas, corrige o limpia esas filas en desarrollo para evitar inconsistencias al filtrar en el Paso 4.
2. **Extraer autenticación compartida a `src/lib/auth.ts`:**
   - Crea `requireAuthenticatedUser(request: Request)` que:
     1. Extraiga el token del header `Authorization: Bearer <token>`. Si falta, lance `AppError("Debes iniciar sesión.", 401, "UNAUTHORIZED")`.
     2. Obtenga el cliente con `getServerSupabase(token)`. Si es `null`, lance `AppError("Servicio de autenticación no configurado.", 503, "AUTH_UNAVAILABLE")`.
     3. Llame a `supabase.auth.getUser(token)`. Si hay error o no hay usuario, lance `AppError("Sesión inválida o expirada.", 401, "UNAUTHORIZED")`.
     4. Retorne `{ supabase, user }`.
3. **Centralizar respuestas de error en `src/lib/errors.ts`:**
   - Agrega y exporta `toErrorResponse(error: unknown, context: string)` manejando `ZodError` (`400`, `VALIDATION_ERROR` con detalle por campo), `AppError` (status y código propios) y errores no controlados (`500`, `INTERNAL_ERROR` con `console.error`).
   - Reemplaza la función local `errorResponse` en [src/app/api/resources/generate/route.ts](./src/app/api/resources/generate/route.ts) por `requireAuthenticatedUser` y `toErrorResponse`.
4. **Retornar `id` y `createdAt` al guardar en `POST /api/resources/generate`:**
   - Cambia el `.insert(...)` en `pedagogical_resources` para encadenar `.select("id, created_at").single()`.
   - Responde con `{ id: data?.id ?? null, createdAt: data?.created_at ?? null, ...result, saved }`, manteniendo la degradación controlada (`id: null, saved: false`) si el insert falla para no perder el recurso generado por la IA.
5. **Hacer dinámico `LoadingState.tsx`:**
   - Agrega props opcionales (`tipoRecurso?: TipoRecurso` o `label?: string`) para mostrar mensajes acordes al tipo en curso (ej. `"Generando tu taller…"`, `"Generando tu rúbrica…"`).

**Verificación rápida del paso:**
- Busca caracteres corruptos (`Select-String -Path src\**\*, supabase\**\* -Pattern 'Ã'`) y confirma que no queden coincidencias.
- Ejecuta `npm run lint` y `npm run build`.

---

### Paso 2: Soporte completo de los 4 tipos de recursos en el Frontend

**Objetivo:** Permitir al docente seleccionar, generar y visualizar `planeacion`, `taller`, `rubrica` y `dua` desde la interfaz principal.

**Archivos a crear / modificar:**
- Modificar: `src/components/useGenerateResource.ts`
- Modificar: `src/components/GeneratorForm.tsx`
- Crear: `src/components/TallerViewer.tsx`
- Crear: `src/components/RubricaViewer.tsx`
- Crear: `src/components/DuaViewer.tsx`
- Crear: `src/components/ResourceViewer.tsx`
- Modificar: `src/app/page.tsx`

**Acciones detalladas:**
1. **Actualizar el hook `src/components/useGenerateResource.ts`:**
   - Incluye `tipoRecurso` en `GenerateInput` y envíalo en el `POST /api/resources/generate` (eliminando el valor fijo `"planeacion"`).
   - Define el tipo de resultado `GeneratedResourceResult` (`GenerateResponse & { id: string | null; saved: boolean; createdAt?: string | null }`).
   - Reemplaza la propiedad de estado `planeacion` por `resource: GeneratedResourceResult | null`.
2. **Actualizar `src/components/GeneratorForm.tsx`:**
   - Añade un selector claro de `tipoRecurso` (tabs o tarjetas seleccionables) con las 4 opciones:
     - `planeacion`: **Planeación de clase** (5 fases + DBA + DUA).
     - `taller`: **Taller / Guía imprimible** (secciones y actividades para estudiantes).
     - `rubrica`: **Rúbrica de evaluación** (niveles Superior, Alto, Básico, Bajo — Decreto 1290).
     - `dua`: **Adaptaciones DUA / PIAR** (ajustes razonables y actividades de bajo costo).
   - Adapta el texto del botón principal según `tipoRecurso` (ej. `"Generar taller"`, `"Generar rúbrica"`).
   - Agrega la prop opcional `defaultGrade?: number` para inicializar `grado` con la preferencia del perfil docente (que se conectará en el Paso 5).
3. **Crear visores específicos:**
   - `src/components/TallerViewer.tsx`:
     - Encabezado listo para imprimir con campos en blanco para el estudiante (`Nombre:`, `Fecha:`, `Grado:`, `Área:`).
     - Instrucciones generales, listado de `secciones` con sus actividades numeradas y etiqueta visual del `tipo` de actividad.
     - Sección de `materialesBajoCosto` y bloque de `adaptacionesDUA`.
   - `src/components/RubricaViewer.tsx`:
     - Encabezado con título, área y grado.
     - Tabla responsiva (`overflow-x-auto`) con columnas: `Criterio`, `Superior`, `Alto`, `Básico`, `Bajo`, con estilos de alto contraste y bordes definidos para impresión.
   - `src/components/DuaViewer.tsx`:
     - Tres bloques para los principios DUA (`Representación`, `Acción y expresión`, `Motivación y participación`) más un bloque destacado para `Ajustes razonables PIAR`.
     - Listado de `actividadesBajoCosto` mostrando título, duración en minutos, descripción y materiales.
4. **Crear el orquestador `src/components/ResourceViewer.tsx`:**
   - Recibe el recurso (`GenerateResponse` más `id?`, `saved?`, metadatos opcionales) y renderiza `PlaneacionViewer`, `TallerViewer`, `RubricaViewer` o `DuaViewer` según `tipoRecurso`.
   - Muestra un indicador discreto de estado de guardado (`"Guardado en tu biblioteca"` cuando `saved === true`, o un aviso amarillo si `saved === false`).
   - Incluye la barra de acciones superior (botones **Descargar PDF**, **Descargar DOCX**, **Imprimir**, y enlaces/acciones de edición o eliminación cuando el recurso tenga `id`).
5. **Actualizar `src/app/page.tsx`:**
   - Conectar `ResourceViewer` en lugar de `PlaneacionViewer` y pasar el `tipoRecurso` seleccionado a `LoadingState`.

**Verificación rápida del paso:**
- Ejecuta `npm run lint` y `npm run build`.
- En `npm run dev`, genera al menos un recurso de cada uno de los 4 tipos y confirma que se renderizan correctamente sin errores en consola.

---

### Paso 3: Exportación a PDF y DOCX (y vista de impresión)

**Objetivo:** Cumplir el requisito de [SPEC.md](./SPEC.md) de exportar talleres, guías, planeaciones, rúbricas y adaptaciones DUA a formatos **PDF** y **DOCX**, compatibles con Google Cloud Run (Node 22 Alpine sin navegador headless).

**Dependencias a instalar:**
```powershell
npm install docx jspdf jspdf-autotable
```
*(Estas librerías son 100% JavaScript/TypeScript, no requieren Chromium/Puppeteer ni binarios nativos en el contenedor Docker.)*

**Archivos a crear / modificar:**
- Crear: `src/services/export/exportMetadata.ts`
- Crear: `src/services/export/docxExporter.ts`
- Crear: `src/services/export/pdfExporter.ts`
- Crear: `src/app/api/resources/[id]/export/route.ts`
- Opcional (recomendado): `src/app/api/resources/export/route.ts` (para exportar cuando `saved === false`)
- Modificar: `src/app/globals.css`
- Modificar: `src/components/ResourceViewer.tsx`

**Acciones detalladas:**
1. **Definir metadatos y nombres de archivo (`src/services/export/exportMetadata.ts`):**
   - Crea la interfaz `ExportDocumentMetadata` (`teacherName?`, `institution?`, `generatedAt?`, `grade`, `area`, `topic`).
   - Crea una función `buildExportFilename(tipoRecurso, grade, topic, format)` que genere nombres limpios en minúsculas sin tildes ni caracteres especiales (ej. `planeacion-grado-3-fracciones.pdf`).
2. **Implementar generador DOCX (`src/services/export/docxExporter.ts`):**
   - Exporta `generateDocxBuffer(resource: GenerateResponse, metadata: ExportDocumentMetadata): Promise<Buffer>`.
   - Estructura cada tipo con encabezados, párrafos, viñetas y tablas de `docx`:
     - `planeacion`: ficha técnica + DBA/estándar/objetivo + tabla o bloques para las 5 fases + materiales + DUA/PIAR + evidencias.
     - `taller`: encabezado con líneas para `Nombre del estudiante` y `Fecha` + instrucciones + secciones y actividades con espacio de respuesta + materiales y DUA.
     - `rubrica`: tabla formal de 5 columnas (`Criterio`, `Superior`, `Alto`, `Básico`, `Bajo`) con encabezados sombreados.
     - `dua`: bloques de principios DUA, ajustes PIAR y tabla/lista de actividades de bajo costo.
3. **Implementar generador PDF (`src/services/export/pdfExporter.ts`):**
   - Exporta `generatePdfBytes(resource: GenerateResponse, metadata: ExportDocumentMetadata): Uint8Array` usando `jsPDF` (tamaño carta `letter`, orientación `portrait`, o `landscape` opcional en rúbricas anchas) y `autoTable` para tablas de fases y rúbricas.
   - Asegura el manejo correcto de saltos de página automáticos, márgenes consistentes, fuente legible y pie de página con numeración (`Página X de Y`).
   - Verifica el soporte de tildes y `ñ` en español con las fuentes incluidas en `jsPDF` (por ejemplo `helvetica`, validando que caracteres comunes del español se impriman correctamente).
4. **Crear el endpoint de exportación (`src/app/api/resources/[id]/export/route.ts`):**
   - En Next.js 16, recuerda leer el parámetro dinámico con `const { id } = await context.params;`.
   - Autentica con `requireAuthenticatedUser(request)`.
   - Valida que `id` sea un UUID válido y que el query param `format` sea `"pdf"` o `"docx"`.
   - Consulta el recurso en `pedagogical_resources` por `id` (RLS garantiza que solo acceda el propietario; si no existe, responde `404`).
   - Consulta `profiles` del usuario para obtener `full_name` e `institution` para el encabezado.
   - Valida el contenido contra `outputSchemas[resource_type]` y genera el archivo.
   - Retorna `new NextResponse(bytes, { status: 200, headers })` con:
     - `Content-Type`: `application/pdf` o `application/vnd.openxmlformats-officedocument.wordprocessingml.document`.
     - `Content-Disposition`: `attachment; filename="..."`.
     - `Cache-Control`: `private, no-store`.
   - *(Opcional recomendado)* Crea `POST /api/resources/export` que reciba `{ tipoRecurso, contenido, grado?, area?, tema?, format }` validado con Zod para permitir descargar incluso si el guardado en BD falló (`saved: false`).
5. **Estilos de impresión y botones en UI:**
   - En [src/app/globals.css](./src/app/globals.css), agrega reglas `@media print` para ocultar elementos `.no-print` (barra de navegación, formularios, botones de acción) y ajustar márgenes de página.
   - En `ResourceViewer.tsx`, conecta **Descargar PDF**, **Descargar DOCX** (usando `fetch` con `Authorization: Bearer <token>`, `response.blob()` y descarga programática) e **Imprimir** (`window.print()`).

**Verificación rápida del paso:**
- Descarga un PDF y un DOCX de cada uno de los 4 tipos (`planeacion`, `taller`, `rubrica`, `dua`).
- Ábrelos en un visor PDF y en Word / LibreOffice / Google Docs para comprobar que no están corruptos, muestran tildes/ñ correctamente y las tablas no se cortan mal.

---

### Paso 4: Biblioteca / Historial de Recursos del Docente (CRUD completo)

**Objetivo:** Permitir que cada docente consulte, filtre, busque, edite y elimine sus recursos pedagógicos guardados en `pedagogical_resources`.

**Archivos a crear / modificar:**
- Modificar o crear esquemas: `src/schemas/pedagogicalSchemas.ts` (o `src/schemas/resourceApiSchemas.ts`)
- Crear: `src/app/api/resources/route.ts` (`GET`)
- Crear: `src/app/api/resources/[id]/route.ts` (`GET`, `PATCH`, `DELETE`)
- Crear: `src/components/AppHeader.tsx`
- Crear: `src/components/ResourceFilters.tsx`
- Crear: `src/components/ResourceList.tsx`
- Crear: `src/app/recursos/page.tsx`
- Crear: `src/app/recursos/[id]/page.tsx`
- Modificar: `src/app/page.tsx` (integrar `AppHeader`)

**Acciones detalladas:**
1. **Esquemas de API para listado y edición:**
   - `uuidParamSchema`: `z.string().uuid("ID de recurso inválido")`.
   - `resourceListQuerySchema`: `tipoRecurso` opcional (`enum(TIPOS_RECURSO)`), `grado` opcional (`coerce.number().int().min(1).max(5)`), `area` opcional (`enum(AREAS)`), `q` opcional (string `trim().max(100)`), `page` (`coerce.number().int().min(1).default(1)`), `pageSize` (`coerce.number().int().min(1).max(50).default(12)`).
   - `updateResourceSchema`: `{ topic?: string (3..200), content?: unknown }` con validación de que al menos un campo esté presente.
2. **Endpoint de listado (`GET /api/resources` en `src/app/api/resources/route.ts`):**
   - Autentica con `requireAuthenticatedUser`.
   - Parsea query params con `resourceListQuerySchema`.
   - Construye la consulta sobre `pedagogical_resources` seleccionando `id, resource_type, grade, area, topic, created_at, updated_at` con `{ count: "exact" }`.
   - Aplica filtros condicionales (`.eq("resource_type", ...)`, `.eq("grade", ...)`, `.eq("area", ...)`, `.ilike("topic", `%${q}%`)`), ordena por `created_at desc` y pagina con `.range(from, to)`.
   - Devuelve `{ items, total, page, pageSize }`.
3. **Endpoint de detalle, edición y borrado (`src/app/api/resources/[id]/route.ts`):**
   - En todos los handlers (`GET`, `PATCH`, `DELETE`), valida `const { id } = await context.params;` con `uuidParamSchema` y autentica con `requireAuthenticatedUser`.
   - `GET`: obtiene el registro completo; si no existe, responde `404` (`NOT_FOUND`).
   - `PATCH`: consulta el recurso actual para conocer su `resource_type`; si viene `content`, lo valida estrictamente con `outputSchemas[existing.resource_type].parse(body.content)`; actualiza `topic` y/o `content` y retorna el recurso actualizado.
   - `DELETE`: ejecuta `.delete().eq("id", id).select("id").maybeSingle()`; si no existía responde `404`, si existía responde `200` (`{ deleted: true, id }`).
4. **Navegación compartida (`src/components/AppHeader.tsx`):**
   - Barra superior reutilizable (marcada con `print:hidden`) con enlaces a **Generar** (`/`), **Mis recursos** (`/recursos`) y **Mi perfil** (`/perfil`), correo del docente autenticado y botón **Cerrar sesión**.
5. **Páginas de Biblioteca (`/recursos` y `/recursos/[id]`):**
   - `/recursos`: filtros por tipo, grado, área y búsqueda por tema (`ResourceFilters.tsx`), tarjetas/listado (`ResourceList.tsx`) con acciones rápidas (**Ver**, **PDF**, **DOCX**, **Eliminar** con confirmación explícita) y paginación.
   - `/recursos/[id]`: carga el recurso desde `GET /api/resources/[id]`, lo muestra con `ResourceViewer` e incluye un modo de edición controlada (por ejemplo, editar el tema y textos principales como título, objetivo o instrucciones antes de guardar con `PATCH` y re-exportar).

**Verificación rápida del paso:**
- Verifica que un usuario A **no** pueda leer, editar ni borrar recursos de un usuario B (RLS debe devolver `404` / no afectar filas).
- Prueba crear, filtrar, buscar, editar tema/contenido y eliminar un recurso desde `/recursos`.

---

### Paso 5: Perfil del Docente y Mejoras de Autenticación

**Objetivo:** Aprovechar la tabla `public.profiles` ya existente para personalizar la experiencia del docente y enriquecer los documentos exportados.

**Archivos a crear / modificar:**
- Modificar: `src/schemas/pedagogicalSchemas.ts` (o `src/schemas/profileSchemas.ts`)
- Crear: `src/app/api/profile/route.ts` (`GET`, `PATCH`)
- Crear: `src/components/ProfileForm.tsx`
- Crear: `src/app/perfil/page.tsx`
- Modificar: `src/components/AuthPanel.tsx`
- Modificar: `src/app/page.tsx` y `src/components/GeneratorForm.tsx`

**Acciones detalladas:**
1. **Esquema y API de perfil (`/api/profile`):**
   - `profileUpdateSchema`:
     - `full_name`: `z.string().trim().min(2).max(150)`
     - `institution`: `z.string().trim().max(150).nullable().optional()`
     - `default_grade`: `z.number().int().min(1).max(5).nullable().optional()`
   - `GET /api/profile`: autentica con `requireAuthenticatedUser` y consulta `profiles` por `user.id`.
   - `PATCH /api/profile`: valida con `profileUpdateSchema` y actualiza `profiles` por `user.id` retornando el perfil actualizado.
2. **Página y formulario de perfil (`/perfil`):**
   - `ProfileForm.tsx` permite editar Nombre completo, Institución educativa y Grado predeterminado (`Ninguno` o `1.°` a `5.°`), mostrando estado de guardado y errores de validación.
3. **Integración con el generador y exportadores:**
   - En `src/app/page.tsx`, carga el perfil del usuario autenticado al iniciar y pasa `default_grade` a `GeneratorForm`.
   - En los endpoints de exportación (Paso 3), lee `full_name` e `institution` de `profiles` para incluirlos en el encabezado de PDF y DOCX.
4. **Mejoras en `src/components/AuthPanel.tsx`:**
   - En modo `signup`, agrega un campo opcional `Nombre completo` y envíalo en `supabase.auth.signUp({ email, password, options: { data: { full_name } } })` (el trigger `002_auth_profile_trigger.sql` ya lee `raw_user_meta_data ->> 'full_name'`).
   - Traduce los errores comunes de Supabase Auth (`Invalid login credentials`, `Email not confirmed`, `User already registered`, etc.) a mensajes claros en español.

**Verificación rápida del paso:**
- Registra un usuario nuevo ingresando nombre completo y comprueba en Supabase que `public.profiles.full_name` se pobló correctamente.
- Cambia `default_grade` e `institution` en `/perfil`, recarga `/` y verifica que `GeneratorForm` inicia en el grado guardado y que el PDF exportado muestra la institución.

---

### Paso 6: Calidad, Seguridad, Pruebas Automatizadas y Preparación Cloud Run

**Objetivo:** Asegurar la confiabilidad del sistema mediante pruebas automatizadas, revisión de seguridad y documentación actualizada para despliegue en Google Cloud Run.

**Archivos a crear / modificar:**
- Crear: `src/app/api/health/route.ts`
- Modificar: `package.json` (agregar `vitest` y script `"test": "vitest run"`)
- Crear: pruebas bajo `src/**/*.test.ts` (o `tests/`)
- Modificar: `README.md`

**Acciones detalladas:**
1. **Endpoint de salud para Cloud Run (`src/app/api/health/route.ts`):**
   - Implementa `GET /api/health` devolviendo `{ status: "ok", timestamp: new Date().toISOString() }` con status `200` (sin exponer variables de entorno ni secretos).
2. **Auditoría de seguridad y Next.js 16:**
   - Verifica que ningún endpoint acepte `profile_id` o `userId` desde el cuerpo de la petición; siempre debe provenir de `requireAuthenticatedUser`.
   - Verifica que no existan comentarios `// TODO`, credenciales hardcodeadas ni archivos temporales.
   - Documenta en [README.md](./README.md) y en [src/lib/rateLimit.ts](./src/lib/rateLimit.ts) que el límite de peticiones en memoria aplica por instancia; si se escala Cloud Run a múltiples instancias (`max-instances > 1`), se recomienda migrar a un almacén compartido (Redis/Memorystore).
3. **Implementar suite de pruebas automatizadas (`vitest`):**
   - Instala Vitest como dependencia de desarrollo:
     ```powershell
     npm install -D vitest
     ```
   - Agrega `"test": "vitest run"` en [package.json](./package.json).
   - Escribe pruebas para:
     - `pedagogicalSchemas`: validación de áreas con tildes, rechazo de grados `< 1` o `> 5`, validación de los 4 esquemas de salida.
     - `rateLimit`: permite hasta el máximo configurado y bloquea al excederlo dentro de la ventana.
     - `docxExporter` y `pdfExporter`: generan buffers/bytes no vacíos para los 4 tipos de recurso, verificando firma binaria (`PK` para `.docx` y `%PDF` para `.pdf`).
     - Handlers de API (`/api/resources/generate`, `/api/resources`, `/api/resources/[id]`) con mocks de Supabase y Vertex AI: casos `401` sin token, `400` payload inválido, `429` rate limit y `200` éxito.
4. **Actualizar `README.md`:**
   - Reemplaza la plantilla por defecto de `create-next-app` por la documentación real del proyecto: propósito, arquitectura de carpetas, configuración de `.env.local`, aplicación de migraciones en Supabase, comandos (`dev`, `lint`, `test`, `build`) y guía de build/despliegue en Google Cloud Run.

**Verificación rápida del paso:**
- Ejecuta `npm test` y confirma que todas las pruebas pasan sin errores ni casos omitidos.

---

### Paso 7: Verificación Integral y Cierre de Fase 2

Ejecuta la verificación completa en orden tras finalizar todas las ediciones:

1. **Verificación estática y de pruebas:**
   ```powershell
   npm run lint
   npm test
   npm run build
   ```
   Todos deben finalizar con código de salida `0`.

2. **Prueba funcional de extremo a extremo en `npm run dev`:**
   - Registro de usuario con nombre completo e inicio de sesión.
   - Edición de perfil en `/perfil` (institución + grado predeterminado) y comprobación en `/`.
   - Generación y visualización de los 4 tipos: Planeación, Taller, Rúbrica y DUA.
   - Consulta en `/recursos`, uso de filtros (tipo, grado, área, búsqueda por tema), edición de un recurso (`PATCH`) y eliminación (`DELETE`).
   - Descarga de **PDF** y **DOCX** de los 4 tipos y prueba de **Imprimir** en navegador.

3. **Validación del contenedor Docker para Cloud Run (opcional si Docker está instalado):**
   ```powershell
   docker build `
     --build-arg NEXT_PUBLIC_SUPABASE_URL="https://tu-proyecto.supabase.co" `
     --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY="tu-anon-key" `
     -t asistente-docentes:fase2 .
   ```
   Verifica que la imagen construye sin errores y que `GET /api/health` responde `200 OK` al arrancarla.

---

## 4. Checklist de Criterios de Aceptación (Definition of Done — Fase 2)

- [ ] Codificación UTF-8 corregida en `src/schemas/pedagogicalSchemas.ts` y `supabase/migrations/001_initial_schema.sql`.
- [ ] Helpers compartidos `src/lib/auth.ts` y `toErrorResponse` en `src/lib/errors.ts` adoptados en todos los endpoints.
- [ ] Generación y visualización funcional en UI para los 4 tipos: `planeacion`, `taller`, `rubrica` y `dua`.
- [ ] Exportación funcional a **PDF** y **DOCX** para los 4 tipos, más estilos `@media print` en navegador.
- [ ] Biblioteca `/recursos` y detalle `/recursos/[id]` con filtros, búsqueda, paginación, edición (`PATCH`) y eliminación (`DELETE`) protegidos por RLS.
- [ ] Perfil docente (`/perfil` y `/api/profile`) integrado con `GeneratorForm` y encabezados de exportación.
- [ ] Endpoint `GET /api/health` operativo y `README.md` actualizado.
- [ ] `npm run lint`, `npm test` y `npm run build` ejecutados y aprobados después del último cambio.
