# Auditoría técnica integral

Asistente Pedagógico para Docentes de Primaria

Informe v001 · 31 de diciembre de 2026 · Evaluación local previa a publicación

**Concepto técnico final**  NO APROBADA

El resultado generado puede seguir visible al cerrar la sesión. Además, una actualización parcial de perfil envía valores nulos para preferencias omitidas. La aprobación requiere cerrar estos defectos y verificar una entrega reproducible.

## 2. Identificación de la aplicación

asistente_docentes · paquete privado 0.1.0 · hito documental MVP v1.0. Aplicación web para docentes de preescolar y primaria en Colombia. Genera materiales, adaptaciones, evaluaciones y planeadores con IA. Permite consultar, modificar, imprimir y exportar recursos de una biblioteca personal.

Rama main · seguimiento local origin/main · árbol inicialmente limpio. HEAD 2b40b759dfa6972867c0d2ac2c6d3c3dbbecad42 del 31/12/2026 a las 14:30:19 UTC−05. No se actualizó el remoto.

## 3. Resumen ejecutivo

Se registraron 18 hallazgos. Once se confirmaron, cinco son riesgos potenciales y dos son mejoras. Hay 0 P0, 1 P1, 10 P2, 5 P3 y 2 P4. No se observó una filtración real ni se modificaron datos.

ESLint, la comprobación de tipos y 48 pruebas pasaron. El resultado más importante procede de una prueba adicional de la portada con estado simulado. El formulario de acceso y el visor anterior se renderizaron juntos. El riesgo afecta especialmente a equipos compartidos.

## 4. Alcance y metodología

Revisión estática de la revisión indicada, comparación de requisitos, análisis de dependencias locales y pruebas aisladas en memoria. Se inspeccionaron README, SPEC, AGENTS, el instructivo de fase 2, la estructura de referentes educativos y las guías instaladas de Next sobre organización, rutas y despliegue. La evaluación pedagógica del contenido generado queda pendiente.

Se usaron SPEC.md:3–33, INSTRUCTIVO_FASE_2.md:351–360 y README.md:7–20 como fuentes de requisitos de generación, RLS, perfiles, exportación, configuración y calidad. Se distingue una diferencia documental de una regresión funcional. No se identificaron objetivos cuantitativos de latencia, disponibilidad o cobertura.

Confirmado significa comportamiento reproducido o propiedad directamente verificable en código. Riesgo potencial requiere condiciones no comprobadas. Mejora indica una recomendación de calidad. No verificado indica evidencia insuficiente. No aplicable identifica aspectos ajenos al producto. La confianza mide la solidez de la evidencia y la gravedad considera impacto y alcance.

P0 crítico · P1 alto · P2 medio · P3 bajo · P4 informativo o mejora. El criterio de auditoría para recomendar publicación exige resolver cualquier P1 abierto y acreditar la compilación y el aislamiento entre usuarios.

Referencias defensivas consultadas para clasificar controles, sin transmitir el repositorio. [OWASP, gestión de sesiones](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [MITRE CWE-209](https://cwe.mitre.org/data/definitions/209.html) y [MITRE CWE-20](https://cwe.mitre.org/data/definitions/20.html). No representan una certificación.

## 5. Estado general del proyecto

92 archivos versionados, 67 en src. Hay cinco páginas funcionales, ocho rutas API y cuatro migraciones SQL. El flujo principal verifica identidad, limita generación, valida con Zod, llama al modelo y después intenta guardar. Ante un fallo de persistencia puede devolver el recurso con advertencia y permitir exportación directa.

Fortalezas observadas incluyen componentes compartidos, esquemas de entrada y salida, paginación, identificación desde el token y estados de carga. Los puntos más débiles son la transición entre usuarios, los contratos parciales y la trazabilidad de la entrega.

## 6. Inventario tecnológico

- Entorno local Windows, PowerShell, Node 24.14.0 y npm 11.9.0. Dockerfile:1–29 utiliza Node 22 Alpine en varias etapas, servidor standalone sin privilegios y puerto 8080. Hay clientes Docker y psql locales. No se usaron motores externos.
- src/app y src/components usan TypeScript, TSX, Next 16.5.3 App Router, React y React DOM 19.3.1, Tailwind y su cargador 4.3.3, Lucide React 1.97.0. public contiene recursos SVG.
- src/services, src/lib y src/schemas usan Vertex AI 1.12.0, Supabase JS 2.121.0, Zod 4.6.7, docx 9.23.0, jsPDF 4.2.1 y AutoTable 5.0.9. SQL en supabase/migrations y catálogo JSON en src/data/curriculo.
- TypeScript 5.9.3, ESLint 10.17.0 y Vitest 3.2.7. Se revisaron los manifiestos, tsconfig, configuración de Next y configuración de pruebas. No se instaló software.

## 7. Resultados por categoría

**A · Código.** Tipos y lint sin diagnósticos. El manejo central de excepciones y los esquemas compartidos reducen repetición. Persisten conversiones ambiguas, comprobaciones cruzadas ausentes y duplicación al guardar. No se encontraron TODO, FIXME o dangerouslySetInnerHTML en la búsqueda de src. No se certifica ausencia de código muerto.

**B · Arquitectura.** Componentes y hooks separan parte de la presentación. La inversión de dependencias es limitada en rutas que importan clientes concretos. plannerAiService.ts reúne preparación, prompts, normalización y transporte en 670 líneas. Los exportadores DOCX y PDF tienen 659 y 514 líneas. Separar por responsabilidad y probar contratos comunes, especialmente AD-18.

**C · Seguridad.** src/lib/auth.ts:13–32 valida Bearer con getUser. src/lib/supabase.ts:14–35 desactiva persistencia en servidor y la habilita en navegador. Las consultas dependen de RLS. La sesión visual requiere AD-01. Revisar mensajes con AD-07 y entradas según CWE-20. Git ignora .env.local y credentials. Docker también los excluye. La plantilla declara las cinco variables de SPEC. El barrido acotado no encontró patrones de claves privadas, claves Google ni JWT en archivos rastreados. No se inspeccionaron valores locales ni todo el historial. Cifrado efectivo, TLS, rotación y políticas operativas no verificados.

**D · Funcionalidad.** AppHeader.tsx:13–16 enlaza materiales, planeadores, biblioteca y perfil. Se identificaron detalle, formularios de edición, confirmación de borrado y descarga. Hay cinco tipos de material y cuatro escalas de planeador en los esquemas. El generador actual excluye planeacion. Ver AD-02 a AD-06 y AD-12. No se ejecutó una sesión completa con proveedor real.

**E · Rendimiento.** El listado selecciona metadatos y limita la página a 50. Ordena solo por created_at. Conviene añadir un desempate estable al paginar. El índice GIN sobre content no cubre la búsqueda de topic. Medir recuentos y filtros con volúmenes representativos. Se observó liberación de URL de descarga y cancelación de la suscripción de sesión. No se hicieron perfiles de memoria ni pruebas de carga. AD-09 y AD-14.

**F · Interfaz.** layout.tsx declara español y estructura adaptable. globals.css:21–31 incluye impresión. LoadingState.tsx:26–27 y ErrorState.tsx:11 usan anuncios de estado y alerta. Revisar AD-03 y AD-13. Faltan pruebas a 320, 768 y 1440 px, zoom, teclado, lector de pantalla, contraste e impresión multipágina.

**G · Datos.** La migración 001:5–33,43–78 define UUID, claves foráneas en cascada, comprobaciones, índices, fechas de actualización y políticas por propietario. La 002 crea perfiles, la 003 incorpora planeadores y la 004 amplía grados y tipos. JSONB no nulo no garantiza estructura. La generación externa y el guardado son operaciones separadas. No se validaron transacciones en vivo, copias, restauración ni políticas desplegadas. AD-08 y AD-10.

**H · QA.** Hay pruebas unitarias, de rutas con dobles y de exportación. Faltan pruebas integrales del navegador, migraciones, acceso de dos identidades, actualización concurrente y fidelidad documental. La cobertura porcentual no se midió.

**I · Configuración y licencias.** El bloqueo registra 618 entradas aparte de la raíz, todas con campo de licencia. Aparecen MIT, Apache, BSD, ISC, MPL, LGPL, CC y expresiones combinadas. Esto no acredita cumplimiento de redistribución. npm ls marcó extraneous a @emnapi/runtime, @img/sharp-wasm32 y tslib. No se demostró incompatibilidad. Quedan pendientes avisos de seguridad vigentes y un entorno limpio con Node 22.

**J · Compilación y firma.** El manifiesto local contiene las cinco páginas y ocho rutas previstas. BUILD_ID tiene fecha local 13:45:40, anterior al commit. La cronología no demuestra divergencia ni equivalencia. Git informó N para firma de HEAD y no enumeró etiquetas locales. No se acreditó firma ni procedencia de imagen. La firma de instaladores móviles o de escritorio no aplica. No se autoriza publicación con esta evidencia.

**K · Documentación.** README explica instalación, variables, migraciones y Cloud Run. Hay instrucciones de desarrollo y referentes curriculares. No se identificaron manual de usuario independiente, CHANGELOG ni licencia raíz en los archivos versionados. El paquete es privado. Conciliar AD-12 y AD-16 antes del cierre.

## 8. Matriz consolidada de hallazgos

| ID | Nivel | Estado | Confianza | Hallazgo |
|---|---|---|---|---|
| AD-01 | P1 | Confirmado | Alta | Material visible al cerrar sesión |
| AD-02 | P2 | Confirmado | Alta | PATCH borra preferencias omitidas |
| AD-03 | P2 | Confirmado | Alta | La última página puede quedar vacía y sin navegación |
| AD-04 | P2 | Confirmado | Alta | Grados ausentes se interpretan como Transición |
| AD-05 | P2 | Confirmado | Alta | La API admite combinaciones que el formulario excluye |
| AD-06 | P2 | Confirmado | Alta | Las fechas imposibles cambian de mes |
| AD-07 | P2 | Riesgo potencial | Alta | Detalles internos en mensajes públicos |
| AD-08 | P2 | Confirmado | Alta | Usuarios anteriores pueden quedar sin perfil |
| AD-09 | P2 | Riesgo potencial | Alta | Respuestas fuera de orden en búsquedas |
| AD-10 | P2 | Riesgo potencial | Media | Ediciones simultáneas sin detección de conflicto |
| AD-11 | P2 | Riesgo potencial | Alta | La salida de IA puede discrepar de la ficha |
| AD-12 | P3 | Confirmado | Alta | El generador cambió de alcance sin actualizar la aceptación |
| AD-13 | P3 | Confirmado | Alta | El acceso depende de indicaciones que desaparecen |
| AD-14 | P3 | Riesgo potencial | Alta | Las cuotas son locales a la instancia |
| AD-15 | P3 | Confirmado | Alta | Dos paquetes transitivos marcados obsoletos |
| AD-16 | P3 | Confirmado | Alta | Falta una referencia única para la entrega |
| AD-17 | P4 | Mejora | Alta | Ampliar las comprobaciones de exportación |
| AD-18 | P4 | Mejora | Alta | Centralizar el resultado del guardado |

### AD-01 · Material visible al cerrar sesión

Sesión y privacidad · P1 · Confirmado · Confianza alta

**Ubicación**  src/app/page.tsx:15–21,42–76 · src/components/useAuthSession.ts:22–29 · src/components/useGenerateResource.ts:44–55,77–85

**Evidencia y causa**  La sesión controla el formulario, pero el visor depende solo de resource. E4 produjo AuthPanel y ResourceViewer juntos sin sesión. El estado del resultado sobrevive al cambio de identidad.

**Impacto**  En un equipo compartido queda visible el último material, que puede incluir contexto individual. No se observó acceso a la base de otra cuenta.

**Reproducción aislada**  Renderizar Home con sesión nula y un recurso sintético previo. Repetir con una generación pendiente al salir.

**Corrección recomendada**  Montar formulario y resultados bajo una rama autenticada con clave de usuario. Descartar respuestas tardías y limpiar el estado al salir.

**Aceptación**  Al salir y al entrar como B no aparece contenido de A, incluso si la respuesta de A llega después.

### AD-02 · PATCH borra preferencias omitidas

Perfil e integridad · P2 · Confirmado · Confianza alta

**Ubicación**  src/schemas/pedagogicalSchemas.ts:193–196 · src/app/api/profile/route.ts:40–50

**Evidencia y causa**  El contrato permite omitir institución y grado. La ruta transforma la ausencia en null. E4 capturó ambos nulos en update con respuesta 200.

**Impacto**  Un cliente que solo cambia el nombre puede perder ambos datos. El formulario actual suele enviar los tres campos.

**Reproducción aislada**  Invocar PATCH con solo full_name sobre un doble con preferencias previas y registrar el objeto de actualización.

**Corrección recomendada**  Incluir únicamente propiedades presentes y distinguir ausencia de borrado explícito.

**Aceptación**  El nombre cambia sin alterar institución ni grado. null explícito limpia el campo y 0 conserva Transición.

### AD-03 · La última página puede quedar vacía y sin navegación

Biblioteca · P2 · Confirmado · Confianza alta

**Ubicación**  src/app/recursos/page.tsx:19,97–120,161–180 · src/app/api/resources/route.ts:20–29

**Evidencia y causa**  Tras eliminar se vuelve a consultar la misma página. Con 13 filas y tamaño 12, pasar de 13 a 12 deja page en 2 y totalPages en 1 si se obtiene el nuevo total. El paginador se oculta.

**Impacto**  Se pierde acceso visual a los 12 restantes hasta reiniciar la consulta. Si el rango falla, se conserva el estado previo.

**Reproducción aislada**  Simular página 2 con un registro y respuesta posterior vacía de total 12. Evaluar también un error de rango. No borrar datos reales.

**Corrección recomendada**  Ajustar la página al último rango válido y recargarlo tras la confirmación.

**Aceptación**  Con 13 y 25 filas, al simular la retirada del último elemento se ve la página anterior con total correcto.

### AD-04 · Grados ausentes se interpretan como Transición

Validación · P2 · Confirmado · Confianza alta

**Ubicación**  src/schemas/pedagogicalSchemas.ts:28–36 · src/schemas/plannerSchemas.ts:85–87 · src/lib/grades.ts:17–20

**Evidencia y causa**  La conversión numérica admite null y cadena vacía como 0. E3 confirmó ambos casos en materiales. El cero pertenece al dominio.

**Impacto**  Una solicitud incompleta puede generar y guardar un material para otro nivel.

**Reproducción aislada**  Ejecutar E3 con grado nulo, vacío, 0 y 6.

**Corrección recomendada**  Exigir entero en JSON o cadena decimal no vacía antes de convertir. Aplicar el mismo contrato a planeadores.

**Aceptación**  Rechazar nulos, espacios y booleanos. Conservar los ocho grados válidos, incluido 0.

### AD-05 · La API admite combinaciones que el formulario excluye

Funcionalidad · P2 · Confirmado · Confianza alta

**Ubicación**  src/components/GeneratorForm.tsx:80–114 · src/schemas/pedagogicalSchemas.ts:28–41 · src/app/api/resources/generate/route.ts:25–26

**Evidencia y causa**  Los dominios de tipo, grado y área se validan por separado. E3 aceptó rúbrica para Transición y seguimiento para tercero, pese al cambio automático de tipo en la interfaz.

**Impacto**  Los clientes pueden obtener materiales que contradicen la segmentación publicada en README.md:8.

**Reproducción aislada**  Validar las dos combinaciones de E3 sin llamar a IA.

**Corrección recomendada**  Compartir una matriz de compatibilidad por nivel entre formulario y API, previa confirmación pedagógica.

**Aceptación**  Una tabla de pruebas por nivel reproduce las mismas opciones en ambos canales y rechaza incoherencias antes de generar.

### AD-06 · Las fechas imposibles cambian de mes

Calendario · P2 · Confirmado · Confianza alta

**Ubicación**  src/schemas/plannerSchemas.ts:49,61–68 · src/lib/academicCalendar.ts:110–118,296–300

**Evidencia y causa**  La expresión regular verifica la forma. Date.UTC normaliza desbordamientos. E4 aceptó 2026-02-31 y al sumar cero días obtuvo 2026-03-03.

**Impacto**  Una configuración inválida puede desplazar semanas y recesos sin aviso.

**Reproducción aislada**  Sustituir startDate en la configuración predeterminada de 2026 y ejecutar E4.

**Corrección recomendada**  Validar fechas reales antes de proyectar y comprobar el orden de los recesos.

**Aceptación**  Se rechazan 31 de febrero y 29 de febrero de 2026. El 29 de febrero de 2028 es válido.

### AD-07 · Detalles internos en mensajes públicos

Seguridad y errores · P2 · Riesgo potencial · Confianza alta

**Ubicación**  src/lib/errors.ts:35–40 · src/app/api/profile/route.ts:16–17,53–54 · src/services/vertexAiService.ts:229–235 · src/services/plannerAiService.ts:625–631

**Evidencia y causa**  El manejador devuelve el mensaje de AppError y varias rutas interpolan el texto del proveedor. La propagación se confirma por lectura. La presencia de datos sensibles depende del mensaje real.

**Impacto**  Posible divulgación de metadatos operativos o de la solicitud. Referencia CWE-209. Sin evidencia de credenciales divulgadas.

**Reproducción aislada**  En pruebas locales devolver un error ficticio con un marcador inocuo y comparar la respuesta pública.

**Corrección recomendada**  Traducir fallos a códigos estables y registrar únicamente contexto depurado con identificador de correlación.

**Aceptación**  Los errores públicos 500 y 502 conservan un código útil y excluyen el marcador del proveedor.

### AD-08 · Usuarios anteriores pueden quedar sin perfil

Base de datos · P2 · Confirmado · Confianza alta

**Ubicación**  supabase/migrations/002_auth_profile_trigger.sql:12–22,36–41 · src/app/api/profile/route.ts:16–20

**Evidencia y causa**  El disparador sustituye nombres de menos de dos caracteres. La carga histórica excluye los alias de un carácter mediante un predicado de longitud.

**Impacto**  Para ese grupo, GET devolvería 404 y la clave foránea impediría guardar. Se desconoce si existen afectados.

**Reproducción aislada**  Comparar ambas ramas con el alias sintético a@example.invalid en una tabla de prueba o por evaluación del predicado.

**Corrección recomendada**  Usar el mismo nombre de reserva y una migración adicional idempotente para perfiles faltantes.

**Aceptación**  Dos ejecuciones dejan exactamente un perfil válido por usuario, también para alias cortos, sin cambiar perfiles existentes.

### AD-09 · Respuestas fuera de orden en búsquedas

Biblioteca y rendimiento · P2 · Riesgo potencial · Confianza alta

**Ubicación**  src/components/ResourceFilters.tsx:121 · src/app/recursos/page.tsx:31–64,135–144 · src/app/api/resources/route.ts:25–36

**Evidencia y causa**  Cada cambio puede lanzar una consulta con recuento exacto y búsqueda parcial. Cada respuesta sustituye filas y total sin comprobar que sigue vigente.

**Impacto**  Una búsqueda lenta anterior puede reemplazar resultados recientes. El coste del recuento depende de los datos.

**Reproducción aislada**  Con dobles, demorar la consulta A, completar B y resolver A al final.

**Corrección recomendada**  Cancelar la consulta anterior o verificar su secuencia, agrupar pulsaciones y medir el plan SQL antes de añadir índices.

**Aceptación**  Con latencias invertidas solo B controla filas, indicador de carga y total. Registrar consultas por búsqueda.

### AD-10 · Ediciones simultáneas sin detección de conflicto

Persistencia · P2 · Riesgo potencial · Confianza media

**Ubicación**  src/app/api/resources/[id]/route.ts:57–84 · src/components/ResourceEditor.tsx:149 · supabase/migrations/001_initial_schema.sql:48–50

**Evidencia y causa**  PATCH lee el tipo y después actualiza por id. El editor envía el contenido completo y no se compara updated_at.

**Impacto**  Una copia antigua puede sobrescribir cambios de otra pestaña del mismo usuario.

**Reproducción aislada**  En un doble, cargar dos copias de la misma versión y guardar cambios distintos en orden.

**Corrección recomendada**  Aplicar actualización condicional por versión y ofrecer recarga o conciliación.

**Aceptación**  La segunda escritura obsoleta produce un conflicto controlado y conserva la primera.

### AD-11 · La salida de IA puede discrepar de la ficha

Calidad de datos · P2 · Riesgo potencial · Confianza alta

**Ubicación**  src/services/vertexAiService.ts:166–177,249–262 · src/schemas/pedagogicalSchemas.ts:45–48,52–61 · src/app/api/resources/generate/route.ts:35–41

**Evidencia y causa**  La instrucción pide coincidencia del grado. Se valida la estructura y se guarda el grado de entrada junto con contenido devuelto por el modelo sin cotejo final.

**Impacto**  Biblioteca y documento podrían mostrar grados distintos. No se midió la frecuencia del proveedor.

**Reproducción aislada**  Usar una respuesta sintética válida de grado 4 para una petición de grado 3.

**Corrección recomendada**  Comprobar los invariantes de contexto antes de guardar o exportar y gestionar discrepancias.

**Aceptación**  Una discrepancia nunca se persiste como resultado válido. La prueba cubre tanto preescolar como primaria.

### AD-12 · El generador cambió de alcance sin actualizar la aceptación

Requisitos · P3 · Confirmado · Confianza alta

**Ubicación**  INSTRUCTIVO_FASE_2.md:351–360 · src/components/GeneratorForm.tsx:20,28 · src/schemas/pedagogicalSchemas.ts:6–11 · README.md:8–9

**Evidencia y causa**  El criterio exige generar planeacion desde UI. Materiales excluye ese tipo y los planeadores tienen identificadores propios. La API conserva el tipo anterior.

**Impacto**  No hay una prueba inequívoca de aceptación del flujo original. Puede ser una decisión de producto.

**Reproducción aislada**  Comparar el selector con el criterio 355 y los tipos de src/schemas/plannerSchemas.ts:15–21.

**Corrección recomendada**  Documentar la sustitución y conversión de recursos históricos o restablecer la opción si sigue vigente.

**Aceptación**  El criterio vigente tiene una ruta comprobable y los recursos anteriores siguen abriendo y exportando.

### AD-13 · El acceso depende de indicaciones que desaparecen

Accesibilidad · P3 · Confirmado · Confianza alta

**Ubicación**  src/components/AuthPanel.tsx:70–102

**Evidencia y causa**  Los tres campos usan placeholder y autocompletado sin etiquetas visibles persistentes.

**Impacto**  Al escribir desaparecen las instrucciones. No se certificó el comportamiento de lectores de pantalla.

**Reproducción aislada**  Comparar los campos vacíos y con datos ficticios en el formulario de alta.

**Corrección recomendada**  Añadir etiquetas asociadas y ayuda permanente para requisitos de contraseña.

**Aceptación**  Cada control conserva etiqueta visible, nombre accesible y asociación con sus errores.

### AD-14 · Las cuotas son locales a la instancia

Escalabilidad · P3 · Riesgo potencial · Confianza alta

**Ubicación**  src/lib/rateLimit.ts:1–19 · src/app/api/resources/generate/route.ts:13–16 · README.md:63

**Evidencia y causa**  El contador en memoria se limpia parcialmente al superar 5.000 claves y se reinicia con el proceso. La documentación reconoce el alcance local.

**Impacto**  Varias réplicas pueden contabilizar consumos por separado y elevar costes. No se midió la topología real.

**Reproducción aislada**  Comparar dos instancias simuladas del contador con reloj controlado y la misma identidad sintética.

**Corrección recomendada**  Definir la cuota global esperada y centralizarla si se usan réplicas, con expiración y métricas.

**Aceptación**  Prueba en dos procesos que acredita el límite definido por ventana y liberación de claves.

### AD-15 · Dos paquetes transitivos marcados obsoletos

Dependencias · P3 · Confirmado · Confianza alta

**Ubicación**  package-lock.json:7074,8765 · package.json:12–22

**Evidencia y causa**  El bloqueo declara deprecated para node-domexception 1.0.0 y uuid 9.0.1. Son dependencias indirectas.

**Impacto**  Aumenta la carga de mantenimiento. La marca por sí sola no demuestra una vulnerabilidad.

**Reproducción aislada**  Consultar las entradas y ejecutar npm explain para ambos nombres.

**Corrección recomendada**  Evaluar una versión compatible del paquete superior en una rama autorizada y verificar el árbol resultante.

**Aceptación**  Desaparecen las marcas o se documenta la excepción con responsable y fecha. Las pruebas pasan en un entorno limpio.

### AD-16 · Falta una referencia única para la entrega

Versionado y documentación · P3 · Confirmado · Confianza alta

**Ubicación**  package.json:2–4 · package-lock.json:1–10 · README.md:1,17 · SPEC.md:1,12 · src/services/vertexAiService.ts:15

**Evidencia y causa**  Paquete y artefacto declaran 0.1.0. El MVP se denomina v1.0. SPEC indica gemini-2.5-flash y el valor por defecto en código y README es gemini-3.8-flash, configurable.

**Impacto**  Se puede certificar una configuración diferente a la prevista. La denominación del MVP podría ser un hito funcional.

**Reproducción aislada**  Comparar las cabeceras, el valor por defecto y las etiquetas Git locales.

**Corrección recomendada**  Separar hito y versión técnica. Registrar modelo efectivo sin secretos, revisión, imagen y notas de entrega.

**Aceptación**  Una ficha enlaza versión, commit, modelo aprobado y digest de la imagen reproducible.

### AD-17 · Ampliar las comprobaciones de exportación

Pruebas · P4 · Mejora · Confianza alta

**Ubicación**  src/services/export/exporters.test.ts:283–300

**Evidencia y causa**  Los casos de generación comprueban tamaño y cabeceras PK y %PDF. Son pruebas básicas de formato.

**Impacto**  Una regresión de contenido o paginación puede pasar inadvertida.

**Reproducción aislada**  Revisar las aserciones para las nueve muestras y compararlas con el contenido esperado.

**Corrección recomendada**  Abrir los documentos en pruebas, verificar texto, tablas, caracteres españoles y cortes con contenido extenso.

**Aceptación**  Un documento sin una sección obligatoria falla aunque tenga tamaño y cabecera válidos.

### AD-18 · Centralizar el resultado del guardado

Arquitectura · P4 · Mejora · Confianza alta

**Ubicación**  src/app/api/resources/generate/route.ts:28–65 · src/app/api/planners/generate/route.ts:30–70

**Evidencia y causa**  Ambas rutas repiten inserción, extracción del identificador y traducción de errores por texto. La persistencia se mezcla con la respuesta HTTP.

**Impacto**  Una modificación de mensajes o del esquema puede producir avisos distintos en ambos flujos.

**Reproducción aislada**  Comparar ambas ramas de éxito, fallo y resultado vacío.

**Corrección recomendada**  Extraer una operación tipada compartida y traducir errores por código estable, preservando diferencias de dominio.

**Aceptación**  Pruebas de contrato verifican id, saved y saveWarning en ambos flujos con y sin persistencia.

## 9. Evidencias y resultados de pruebas

El archivo EVIDENCIAS_v001.md contiene los comandos, los códigos de los lotes de inspección y las pruebas adicionales reproducibles. Las reproducciones de las fichas que no figuran como ejecutadas aquí son propuestas para entornos aislados.

**E1 · Comprobaciones locales.** npm.cmd run lint, tsc.cmd --noEmit --incremental false, npm.cmd ls --depth=0 y node --check .next/standalone/server.js terminaron con código 0. La última orden comprueba la sintaxis del lanzador existente. No compila Next.

**E2 · Pruebas.** npm.cmd test -- --no-cache --configLoader runner terminó con código 1 antes de recoger pruebas porque __dirname no estaba definido en ese cargador. No implica un fallo del script convencional. Se invocó startVitest sin caché con entorno node y alias @ a src equivalentes a vitest.config.ts. Código 0, 10 archivos, 48 pruebas, 2,72 s. El aviso de restricción SQL correspondió al caso simulado de guardado fallido.

| Grupo | Archivos | Pruebas aprobadas |
|---|---|---|
| Calendario, referentes, grados, cuotas y catálogo | 5 | 20 |
| Esquemas pedagógicos y planeadores | 2 | 9 |
| Rutas de recursos y planeadores | 2 | 9 |
| Exportadores | 1 | 10 |

**E3 · Contratos.** Node y TypeScript en memoria, código 0. El esquema aceptó los dos pares de nivel y tipo de AD-05, convirtió null y cadena vacía en 0, rechazó 6 y aceptó 3 para taller. El esquema de perfil con solo nombre dejó fuera las dos preferencias.

**E4 · Comportamiento aislado.** Código 0. La fecha inexistente pasó el esquema y cambió al 3 de marzo. React renderizó simultáneamente los marcadores de acceso y visor en Home con sesión nula y resultado previo. PATCH devolvió 200 con dos nulos en la operación capturada por el doble. Los códigos de proceso indican ejecución correcta del experimento, incluso cuando reveló un defecto.

**E5 · Artefacto previo.** SHA-256 de .next/standalone/server.js, exclusivamente del lanzador, sin valor de firma ni de hash de imagen.

F204DF2BDE180712FB584F0C584721404F3D627C8E532B3A5FEFC9B621ECD251

## 10. Plan de correcciones priorizado

1. Antes de publicar, el equipo de interfaz debe resolver AD-01 y comprobar salida, cambio de usuario y respuestas tardías también en planeadores, detalle, lista y perfil. QA debe ejecutar estas transiciones con dos identidades sintéticas.
2. API y datos deben abordar AD-02, AD-04 a AD-08, AD-10 y AD-11. Incorporar pruebas de contrato, errores simulados y una migración ensayada sobre datos ficticios con verificación de integridad y restauración.
3. Interfaz y plataforma deben atender AD-03, AD-09, AD-13 y AD-14. Comprobar rangos vacíos, latencias invertidas, teclado y cuotas con múltiples procesos.
4. Producto, plataforma y QA deben resolver AD-12, AD-15 y AD-16, y programar AD-17 y AD-18. Antes de aprobar, repetir lint, tipos y pruebas, compilar desde una copia limpia del commit, verificar la imagen, su procedencia y las políticas RLS en un entorno desechable autorizado.

## 11. Riesgos residuales

Persisten incertidumbres sobre calidad curricular y exactitud de la IA, tratamiento del contexto introducido por docentes, costes bajo concurrencia, cambios de proveedores y recuperación ante pérdida de datos. Antes del piloto, definir información admisible, retención, revisión docente y procedimiento de restauración. Registrar responsables de toda excepción aceptada.

## 12. Limitaciones de la auditoría

El alcance permitió crear únicamente informes y evidencias sanitizadas. Se preservó .next. next build puede reemplazar artefactos, cargar variables locales y obtener fuentes externas declaradas en src/app/layout.tsx:2–13. Docker build crea imágenes y capas. No se ejecutó ninguno. No se arrancó el servidor con configuración local ni se accedió a producción, Supabase real o Vertex AI.

No se ejecutó npm audit contra el registro ni se envió el árbol de paquetes a terceros. No se certifican CVE, últimas versiones disponibles, licencias ni cifrado en infraestructura. No se hicieron pruebas de intrusión, borrados, DDL, simulaciones sobre cuentas reales ni mediciones de latencia de producción. El análisis de UI fue estático y de renderizado aislado. No abarcó un navegador interactivo.

## 13. Conclusiones

Las validaciones automáticas revisadas funcionan en el entorno de prueba utilizado. El defecto de aislamiento visual y la semántica de actualización parcial justifican detener la publicación. La prueba de regresión debe cubrir cambios de identidad y conservación de preferencias además del flujo normal. Ninguna corrección se aplicó durante la auditoría.

## 14. Concepto técnico final

**NO APROBADA**

Dictamen para la publicación del commit identificado. Reevaluar tras comprobar las correcciones prioritarias, las pruebas con dos usuarios y la correspondencia entre código fuente e imagen de distribución.
