# Regresión de las correcciones de la auditoría v001

31 de diciembre de 2026 · asistente_docentes 0.1.0 · rama observada al cierre `correcciones1`

Base Git `2b40b759dfa6972867c0d2ac2c6d3c3dbbecad42`. Las pruebas corresponden a los cambios del árbol de trabajo sobre esa revisión. No existe un commit nuevo de esta intervención. Se preservan el [informe original](INFORME_AUDITORIA_v001.md) y sus evidencias.

## Resultado

Se implementaron los cambios del P1 y los diez P2. Pasaron **89 pruebas de Vitest en 15 archivos** y una regresión independiente sobre PostgreSQL 18.4. La suite anterior tenía 48 pruebas. Se añadieron 41 casos y se ampliaron comprobaciones existentes. Los resultados locales no equivalen a una aprobación de publicación.

| Comando o control final | Código | Evidencia |
|---|---:|---|
| `npm.cmd test -- --no-cache` | 0 | Vitest 3.2.7, 89 de 89 en 7,48 s. El aviso CONSTRAINT es intencional en la prueba de fallo de guardado. |
| `npm.cmd run lint` | 0 | ESLint sin diagnósticos. |
| `node_modules\.bin\tsc.cmd --noEmit --incremental false` | 0 | Comprobación de tipos sin diagnósticos. |
| `psql -X -h 127.0.0.1 -p <puerto temporal> -U audit_local -d postgres -v ON_ERROR_STOP=1 -f supabase/tests/auditoria_v001.sql` | 0 | REGRESION_SQL_OK y ROLLBACK. Instancia temporal apagada. |
| `git diff --check` | 0 | Sin errores de espacios en el diff rastreado. |
| `git diff --exit-code -- package.json package-lock.json` | 0 | Manifiestos sin cambios. |

Entorno Windows, Node 24.14.0, npm 11.9.0. No se desplegó la aplicación ni se consultaron proveedores reales. Las ejecuciones intermedias de Vitest pasaron con 48, 68 y 83 casos antes de la última ampliación.

## Trazabilidad por hallazgo

| ID | Cambio y verificación | Alcance pendiente |
|---|---|---|
| AD-01 · P1 | SessionPage monta los cinco espacios privados con clave de usuario. Las generaciones y descargas se cancelan al desmontarse. SessionPage.test.tsx comprueba el renderizado con y sin sesión y la clave entre usuarios y renovaciones. | Probar en navegador salida durante una petición y entrada con otra cuenta. Cancelar el cliente no garantiza detener trabajo ya recibido por el servidor. |
| AD-02 · P2 | PATCH de perfil envía solo campos presentes. audit.test.ts de API compara omisión, null y grado cero. | El nombre continúa siendo obligatorio. |
| AD-03 · P2 | requestPage reajusta páginas vacías y retrocede ante HTTP 416. Pruebas de 13 a 12, 25 a 24 y rango inválido en resourcePage.test.ts. | Verificar la respuesta de PostgREST instalado. |
| AD-04 · P2 | gradeSchema valida antes de convertir. Pruebas de los ocho grados y nueve entradas inválidas en schemas/audit.test.ts. | Clientes con entradas vacías deben enviar un grado real. |
| AD-05 · P2 | Se comprueban área, tipo de evaluación y grado. Matriz por nivel y render de ambos niveles en forms.test.tsx. | Validación pedagógica institucional. |
| AD-06 · P2 | Fechas ISO reales, mes válido, orden de recesos y control de desbordamiento UTC. Se ensayaron fechas imposibles y bisiesto. | No valida el calendario de cada institución. |
| AD-07 · P2 | Errores 5xx con código y referencia, mensajes depurados de BD e IA. Pruebas de marcador en respuesta y registro para 500 y 502. | Revisar registros de infraestructura fuera de la aplicación. |
| AD-08 · P2 | Migración 005 ejecutada dos veces con un alias de un carácter y un perfil existente. Se conservó el nombre personalizado. | Aplicar en el entorno de destino bajo autorización. |
| AD-09 · P2 | Cancelación y espera de 250 ms para texto de búsqueda. Orden por fecha e id. Prueba de respuesta A posterior a B. | Medir latencia y número de consultas con carga realista. |
| AD-10 · P2 | PATCH exige updated_at y actualiza condicionalmente. Pruebas de falta de versión, éxito y HTTP 409. PostgreSQL confirmó que la escritura obsoleta no afectó filas. | Los clientes externos deben conservar el valor ISO exacto de GET. |
| AD-11 · P2 | matchesResourceContext comprueba grado, área y, durante generación, duración cuando corresponde. También se aplica a secciones del planeador diario, edición y exportación. Dos discrepancias de grado no llegaron al insert. | Revisar documentos históricos incoherentes que podrían rechazarse al exportar o modificar. |
| AD-12 · P3 | Se restableció Planeación de clase en Materiales y se conserva el flujo de planeadores. Render probado para grados 0 y 3. | Comprobar la calidad de la generación real. |
| AD-13 · P3 | Etiquetas permanentes, descripción de mensajes y roles de alerta o estado. Prueba de marcado de acceso. | Teclado, registro y lector de pantalla en navegador. |
| AD-14 · P3 | La migración 006 incorpora cuota compartida opcional. Vitest simula dos clientes, fallo de RPC y expiración local. SQL comprobó admisión, exceso, independencia y limpieza. | Activación explícita y carga concurrente con varias réplicas. |
| AD-15 · P3 | **Pendiente.** Se mantuvieron node-domexception 1.0.0 y uuid 9.0.1 por la restricción de no actualizar dependencias. | Evaluar los paquetes superiores con autorización para cambiar versiones. |
| AD-16 · P3 | README y SPEC distinguen el hito MVP v1.0 del paquete 0.1.0 y coinciden en el modelo predeterminado. | El digest, la firma y el modelo efectivo dependen de una entrega posterior. |
| AD-17 · P4 | Se inspeccionan XML de DOCX y texto del PDF para nueve tipos, tabla de rúbrica y última actividad de un taller de 60 bloques. Se confirma que el PDF tiene varias páginas. | Pruebas ligadas a la codificación actual de jsPDF. Falta inspeccionar saltos visuales en dispositivos. |
| AD-18 · P4 | saveResource centraliza la validación de contexto y el guardado. Casos de éxito, restricción y respuesta sin fila. | Validar indisponibilidad del proveedor real en entorno de pruebas. |

## Regresión de base de datos

El [script SQL](../../supabase/tests/auditoria_v001.sql) se ejecutó sobre una instancia local nueva sin datos reales, con conexión limitada a loopback. Simula auth.users y auth.uid() y cambia al rol authenticated para probar dos identidades. Las migraciones 001 a 004 se aplican una vez, 005 y 006 dos veces. Se comprobó el aislamiento de perfiles y recursos, el guardado condicional y la ventana de diez solicitudes por minuto. El script revierte su transacción. No debe ejecutarse en una instancia de Supabase existente.

Durante la preparación, el modo monousuario no reprodujo el aislamiento RLS y el ensayo se detuvo. La inicialización por entrada estándar no fue compatible y el sandbox bloqueó una conexión local. Se usó una instancia aislada con autenticación y acceso local autorizado. Una primera copia del script incluyó texto auxiliar al final y psql devolvió 3 después de ROLLBACK. Se corrigió y se repitió desde cero con código 0. Por la restricción de no eliminar archivos, los directorios temporales de PostgreSQL quedaron en la carpeta temporal del sistema. No hay servidores de estas pruebas en ejecución.

## Antes de publicar

1. Ejecutar las migraciones [005](../../supabase/migrations/005_backfill_missing_profiles.sql) y [006](../../supabase/migrations/006_generation_quota.sql) en un entorno de prueba autorizado. Confirmar perfiles, RLS y permisos de RPC. La cuota predeterminada sigue siendo local. Para compartirla, configurar `GENERATION_QUOTA_STORE=postgres` en todas las réplicas después de aplicar 006.
2. Probar en navegador dos usuarios consecutivos, solicitudes demoradas, cierre de sesión, edición en dos pestañas y descargas. Verificar que los clientes de PATCH envían updated_at sin redondear su precisión.
3. Resolver la actualización de transitivas pendiente y verificar una compilación limpia bajo Node 22 con variables de prueba. No se ejecutaron next build ni Docker build, para preservar el artefacto existente y evitar cargar configuración local o solicitar fuentes externas. No se midió cobertura ni se verificó una imagen firmada.
