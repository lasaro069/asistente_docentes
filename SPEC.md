# PROYECTO: Asistente Pedagógico para Docentes de Primaria (MVP v1.0)

La versión de paquete 0.1.0 implementa el hito MVP v1.0. Esta especificación recoge el alcance inicial de primaria. README.md describe la ampliación a preescolar, el seguimiento cualitativo y los planeadores.

## 1. OBJETIVO
Construir una aplicación web Full-Stack para docentes de educación primaria en Colombia (grados 1.° a 5.°), alineada a los DBA (Derechos Básicos de Aprendizaje) y Estándares Básicos de Competencias. El sistema generará:
1. Planeaciones de clase estructuradas (Exploración, Estructuración, Práctica, Transferencia y Valoración).
2. Talleres y guías imprimibles (exportables a PDF/DOCX).
3. Rúbricas de evaluación (Superior, Alto, Básico, Bajo).
4. Adaptaciones DUA/PIAR y actividades con material didáctico reciclable o de bajo costo.

## 2. STACK TECNOLÓGICO Y ARQUITECTURA
- **Framework:** Next.js (App Router) con TypeScript y Tailwind CSS.
- **IA:** Google Vertex AI (`@google-cloud/vertexai`) usando el modelo `gemini-3.8-flash` con salida estructurada en JSON (Structured Outputs).
- **Validación:** Zod para validar tanto los payloads de entrada en los endpoints como el esquema de respuesta de la IA.
- **Base de Datos:** PostgreSQL (Supabase) con consultas parametrizadas / cliente tipado.
- **Despliegue objetivo:** Google Cloud Run (requiere `Dockerfile` optimizado para Next.js `output: 'standalone'`).

## 3. ESTRUCTURA DE CARPETAS REQUERIDA
Organiza el proyecto separando responsabilidades por capas:
- `src/app/api/resources/generate/route.ts` -> Endpoint principal (validación Zod + manejo centralizado de errores).
- `src/services/vertexAiService.ts` -> Conexión a Vertex AI y prompts pedagógicos del sistema.
- `src/schemas/pedagogicalSchemas.ts` -> Esquemas Zod para entrada y salida estructurada (planeación, rúbrica, taller, DUA).
- `src/lib/supabase.ts` -> Cliente de conexión a PostgreSQL/Supabase.
- `src/components/` -> Componentes React reutilizables separados en presentación y lógica (formulario generador, visor de planeación, estados de carga y error).
- `supabase/migrations/001_initial_schema.sql` -> Script SQL con las tablas `profiles` y `pedagogical_resources` (con llaves foráneas, constraints de grado 1 a 5 e índices).

## 4. REGLAS DE CALIDAD Y SEGURIDAD
- No dejar código incompleto ni comentarios `// TODO`.
- Aislar todas las credenciales en `.env.local` y crear un archivo `.env.example` documentado con:
  - `GCP_PROJECT_ID`
  - `GCP_LOCATION`
  - `GOOGLE_APPLICATION_CREDENTIALS`
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Incluir `Dockerfile` y `.dockerignore` listos para Cloud Run.

## 5. INSTRUCCIÓN DE ARRANQUE (FASE 1)
1. Inicializa el proyecto Next.js con TypeScript y Tailwind CSS en esta carpeta.
2. Instala las dependencias necesarias (`@google-cloud/vertexai`, `zod`, `@supabase/supabase-js`, `lucide-react`).
3. Crea la estructura de carpetas, el archivo `.env.example`, la migración SQL inicial, los esquemas Zod, el servicio de Vertex AI y el endpoint `POST /api/resources/generate`.
4. Crea la interfaz inicial en `src/app/page.tsx` con un formulario funcional para generar y visualizar una Planeación de Clase completa, manejando estados de carga (`loading`) y error.
5. Al finalizar, ejecuta `npm run build` para verificar que no existan errores de TypeScript ni de compilación.