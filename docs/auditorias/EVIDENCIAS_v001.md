# Evidencias sanitizadas · auditoría v001

HEAD 2b40b759dfa6972867c0d2ac2c6d3c3dbbecad42 · 31/12/2026 · PowerShell en la raíz del proyecto.

Se registran los códigos del proceso completo. En lotes con varias instrucciones el código final no representa a cada instrucción. Las incidencias internas conocidas se indican por separado. Se omiten rutas personales y volcados de archivos. Ningún comando de reproducción requiere datos reales.

## Herramientas de análisis

### Salida 0

```powershell
npm.cmd run lint
```

```text
> asistente_docentes@0.1.0 lint
> eslint
```

### Salida 0

```powershell
node_modules\.bin\tsc.cmd --noEmit --incremental false
```

```text
Sin diagnósticos.
```

### Salida 0

```powershell
npm.cmd ls --depth=0
```

```text
asistente_docentes@0.1.0 <raíz>
├── @emnapi/runtime@1.11.3 extraneous
├── @google-cloud/vertexai@1.12.0
├── @img/sharp-wasm32@0.35.6 extraneous
├── @supabase/supabase-js@2.121.0
├── @tailwindcss/turbopack@4.3.3
├── @types/node@20.19.43
├── @types/react-dom@19.3.0
├── @types/react@19.3.4
├── docx@9.23.0
├── eslint-config-next@16.5.3
├── eslint@10.17.0
├── jspdf-autotable@5.0.9
├── jspdf@4.2.1
├── lucide-react@1.97.0
├── next@16.5.3
├── react-dom@19.3.1
├── react@19.3.1
├── tailwindcss@4.3.3
├── tslib@2.9.1 extraneous
├── typescript@5.9.3
├── vitest@3.2.7
└── zod@4.6.7
```

### Salida 1

```powershell
npm.cmd test -- --no-cache --configLoader runner
```

```text
> asistente_docentes@0.1.0 test
> vitest run --no-cache --configLoader runner

failed to load config from <raíz>\vitest.config.ts

⎯⎯⎯⎯⎯⎯⎯ Startup Error ⎯⎯⎯⎯⎯⎯⎯⎯
ReferenceError: __dirname is not defined
```

## Inspecciones y experimentos

### Lote 1 · salida 1

Git limpio en main. Node 24.14.0, npm 11.9.0. La búsqueda conjunta de utilidades solo encontró Python.

```powershell
git status --short --branch; git log -1 --format="%H %ci"; Get-ChildItem -Force -Name; git ls-files docs; Get-Content AGENTS.md,package.json; node -v; npm.cmd -v; Get-Command pandoc,python,soffice -ErrorAction SilentlyContinue
```

### Lote 2 · salida 0

Inventario y configuración. Fallaron el glob literal y la ruta supuesta de la guía. python-docx disponible.

```powershell
git ls-files src supabase; Get-Content .gitignore,.dockerignore,next.config.ts,vitest.config.ts,Dockerfile; rg '^#' *.md; Get-Content node_modules/next/dist/docs/01-app/01-getting-started/02-project-structure.md -TotalCount 45; python -c "import docx"
```

### Lote 3 · salida 0

Guías localizadas, encabezados y dobles de pruebas. HEAD sin firma y sin tags locales.

```powershell
rg --files --no-ignore node_modules/next/dist/docs | rg 'structure|route-handlers|deploying'; rg '^#' -g '*.md' | Select-Object -First 90; rg -n 'mock\(|fetch\(|writeFile|unlink' src -g '*.test.ts'; git tag; git log -1 --format=%G?; Get-Date -Format o
```

### Lote 4 · salida 0

Lectura de las guías correctas, SPEC, README, criterios y fuentes.

```powershell
Get-Content node_modules/next/dist/docs/app/getting-started/project-structure.md,node_modules/next/dist/docs/app/getting-started/route-handlers.md,node_modules/next/dist/docs/app/getting-started/deploying.md -TotalCount 20; Get-Content SPEC.md; rg -n '^[^#].*' README.md | Where-Object {$_ -notmatch 'KEY|URL|PROJECT|CREDENTIAL|SECRET'}; Get-Content INSTRUCTIVO_FASE_2.md -Tail 20; Get-Content src/app/layout.tsx
```

### Lote 5 · salida 0

Rutas, índices, restricciones y RLS examinados.

```powershell
rg -n 'save|insert|error|auth|select|after\(|update|count|limit|delete|range|parse' src/app/api -g route.ts; rg -n 'policy|check|references|trigger|index|using|unique' supabase -i
```

### Lote 6 · salida 0

Errores, autenticación, filtros, perfiles y artefacto previo.

```powershell
Get-Content src/lib/errors.ts,src/lib/rateLimit.ts,src/lib/auth.ts; rg -n 'grado|grade|tipoRecurso|tema|topic|area|limit' src/schemas/allResources.ts src/app/api/resources/route.ts src/app/api/planners/generate/route.ts src/components/ProfileForm.tsx src/components/ResourceFilters.tsx; Get-Content supabase/migrations/002*; Get-ChildItem .next -Name
```

### Lote 7 · salida 0

Formulario y rutas. El glob literal de servicios falló. Se repitió con -g.

```powershell
rg -n 'planeacion|rubrica|seguimiento|defaultGrade|default_grade|useState|session|setResult|reset' src/components/GeneratorForm.tsx src/app/page.tsx src/components/useGenerateResource.ts; rg -n 'topic|gemini|timeout|Promise|slice|generateContent|catch' src/services/*Service.ts -g '*.ts'; rg -n 'grade|grado|tema|planeacion|seguimiento' src/schemas/pedagogicalSchemas.ts; Get-Content -LiteralPath 'src/app/api/resources/[id]/route.ts'
```

### Lote 8 · salida 0

E2. 10 archivos, 48 pruebas aprobadas en 2,72 s. Calendario 5, referentes 7, esquemas 4 + 5, rutas 5 + 4, exportadores 10, grados 2, cuotas 2, catálogo 4. Advertencia esperada por restricción simulada.

```powershell
node --input-type=module -e "import {startVitest} from 'vitest/node';import path from 'node:path';const v=await startVitest('test',[],{config:false,watch:false,cache:false,environment:'node'},{configFile:false,resolve:{alias:{'@':path.resolve('src')}}});await v.close()"
```

### Lote 9 · salida 0

Estado de sesión y guardado.

```powershell
Get-Content src/components/useAuthSession.ts,src/app/page.tsx; rg -n 'session|signOut|resource|result|planner|authReady' src/app/planeadores/page.tsx; rg -n 'topic|gemini|timeout|Promise|slice|generateContent|catch' src/services -g '*Service.ts'; Get-Content src/schemas/pedagogicalSchemas.ts -First 48; rg -n 'saved|saveWarning|resourceId' src/components; rg -n 'signOut|onSignOut' src/components/AppHeader.tsx
```

### Lote 10 · salida 0

Validación, perfil, acceso y biblioteca.

```powershell
rg -n 'session|result|saved|signOut|authReady' src/app/planeadores/page.tsx; rg -n 'gemini|error.message|AppError|generateContent|parse\(|rubrica|seguimiento' src/services/vertexAiService.ts; rg -n 'onRetry|Reintentar' src/components/ErrorState.tsx; rg -n 'role=|aria-|<button|<input' src/components/AuthPanel.tsx src/components/LoadingState.tsx src/components/ResourceList.tsx; rg -n 'fetch|useEffect|abort|page|filter|setItems' src/app/recursos/page.tsx; rg -n 'grade|grado|tipo|area' src/schemas/plannerSchemas.ts; Get-Content src/app/api/health/route.ts; Get-Content src/lib/grades.ts -First 36; rg -n 'default_grade|institution|full_name' src/app/api/profile/route.ts src/schemas/pedagogicalSchemas.ts
```

### Lote 11 · salida 0

Flujos de interfaz, proveedor y Supabase.

```powershell
Get-Content src/app/recursos/page.tsx | Select-Object -Skip 59 -First 106; Get-Content src/components/AuthPanel.tsx | Select-Object -Skip 65 -First 43; Get-Content src/services/vertexAiService.ts | Select-Object -Skip 228 -First 29; Get-Content src/services/plannerAiService.ts | Select-Object -Skip 624 -First 14; Get-Content src/components/ErrorState.tsx; rg -n 'it\(|test\(' src/services/export/exporters.test.ts; rg -n 'planner|session' src/app/planeadores/page.tsx; Get-Content src/lib/supabase.ts
```

### Lote 12 · salida 0

E3. Rúbrica 0 y seguimiento 3 aceptados. Nulo y vacío convertidos en 0. Grado 6 rechazado y grado 3 válido. Solo full_name presente.

```powershell
node -e "const fs=require('fs'),ts=require('typescript'),m=require('module'),old=m._resolveFilename;m._resolveFilename=function(p,...a){return old.call(this,p.startsWith('@/')?process.cwd()+'/src/'+p.slice(2):p,...a)};require.extensions['.ts']=(mod,p)=>mod._compile(ts.transpile(fs.readFileSync(p,'utf8'),{module:1,target:9}),p);const s=require('./src/schemas/pedagogicalSchemas.ts');for(const [grado,tipoRecurso,area] of [[0,'rubrica','El arte'],[3,'seguimiento','Lenguaje'],[null,'taller','Lenguaje'],['','taller','Lenguaje'],[6,'taller','Lenguaje'],[3,'taller','Lenguaje']]){let x=s.generateRequestSchema.safeParse({grado,tipoRecurso,area,tema:'Luz'});console.log(JSON.stringify([grado,tipoRecurso,area,x.success,x.data?.grado]))};let i=s.profileUpdateSchema.parse({full_name:'Ana'});console.log(Object.keys(i),i.institution||null,i.default_grade??null)"
```

### Lote 13 · salida 0

618 entradas, dos obsoletas. git grep devolvió 1 sin coincidencias. SHA-256 en E5. 92 archivos. Word instalado.

```powershell
node -e "let l=require('./package-lock.json'),p=Object.values(l.packages).slice(1);console.log(l.version,l.packages[''].version,p.length,p.filter(x=>x.deprecated).length,p.filter(x=>!x.license).length,[...new Set(p.map(x=>x.license))]);console.log(require('./.next/standalone/package.json').version,Object.keys(require('./.next/app-path-routes-manifest.json')))" ; git ls-files | Measure-Object; git check-ignore .env.local credentials/placeholder.json; git grep -IlE 'BEGIN (RSA |EC )?PRIVATE KEY|AIza[0-9A-Za-z_-]{35}|eyJ[a-zA-Z0-9_-]{20,}\.' -- .; Write-Output "grep=$LASTEXITCODE"; Get-FileHash .next/standalone/server.js; Get-Item .next/BUILD_ID | Select-Object LastWriteTime; rg -n 'placeholder|label|autoComplete' src/components/AuthPanel.tsx; rg -n 'PAGE_SIZE|setPage' src/app/recursos/page.tsx; rg -n 'Checklist|Generación y visualización|ejecutados y aprobados' INSTRUCTIVO_FASE_2.md; Get-Command winword,docker,psql -ErrorAction SilentlyContinue; Test-Path 'C:\Program Files\Microsoft Office\root\Office16\WINWORD.EXE'
```

### Lote 14 · salida 0

Exportación, fechas, inventario y clientes locales.

```powershell
rg -n '"deprecated"' package-lock.json; rg -n 'it\(|expect\(|each\(' src/services/export/exporters.test.ts; rg -n 'save|onSubmit|topic|content' src/components/ResourceEditor.tsx; rg -n 'reset|useEffect|planner|setState' src/components/planner/useGeneratePlanner.ts; rg -n 'profile|404' src/app/api/profile/route.ts; rg -n '^[A-Z_]+=' .env.example | ForEach-Object {($_ -split '=')[0]}; git ls-files | Where-Object {$_ -notmatch '^(src|supabase)/'}; git diff --stat HEAD~1 HEAD | Select-Object -Last 12; rg -n 'z.coerce|fecha|date|refine' src/schemas/plannerSchemas.ts; rg -n 'className|print' src/app/globals.css | Select-Object -First 12; Get-Content src/app/api/resources/generate/route.ts -First 43
```

### Lote 15 · salida 0

Calendario y procedencia de transitivas. Lanzador sin error sintáctico.

```powershell
rg -n 'Date|week|Week|throw' src/lib/academicCalendar.ts | Select-Object -First 62; rg -n 'selectedWeek|project|throw' src/services/plannerAiService.ts; rg -n '^(export|const iso)' src/schemas/plannerSchemas.ts | Select-Object -First 16; npm.cmd explain uuid; npm.cmd explain node-domexception; rg -n 'refine|perfil|PATCH' INSTRUCTIVO_FASE_2.md | Select-Object -First 9; git status --porcelain; node --check .next/standalone/server.js
```

### Lote 16 · salida 0

Predicados del calendario, perfil, paquetes y Git.

```powershell
rg -n 'selectedWeek|throw' src/services/plannerAiService.ts; rg -n '^(export|const iso)' src/schemas/plannerSchemas.ts | Select-Object -First 16; rg -n 'export function|throw' src/lib/academicCalendar.ts; Get-Content INSTRUCTIVO_FASE_2.md | Select-Object -Skip 262 -First 10; node -e "for(const [k,v] of Object.entries(require('./package-lock.json').packages))if(v.deprecated)console.log(k,v.version)"; rg -n 'requireAuthenticatedUser|allowRequest' src/app/api -g route.ts | Measure-Object; rg -n 'set|useEffect' src/app/perfil/page.tsx; rg -n 'TODO|FIXME|dangerouslySetInnerHTML' src; git status --short
```

### Lote 17 · salida 0

E4. true y 2026-03-03. React produjo AppHeader, AuthPanel y ResourceViewer. PATCH devolvió 200 con institution y default_grade en null.

```powershell
node -e "const fs=require('fs'),ts=require('typescript'),m=require('module'),old=m._resolveFilename;m._resolveFilename=function(p,...a){return old.call(this,p.startsWith('@/')?process.cwd()+'/src/'+p.slice(2):p,...a)};require.extensions['.ts']=(mod,p)=>mod._compile(ts.transpile(fs.readFileSync(p,'utf8'),{module:1,target:9}),p);const cal=require('./src/lib/academicCalendar.ts'),p=require('./src/schemas/plannerSchemas.ts');let cfg=cal.createDefaultCalendarConfig(2026);cfg.startDate='2026-02-31';console.log(p.academicCalendarConfigSchema.safeParse(cfg).success,cal.addDays(cfg.startDate,0));const react=require('react'),render=require('react-dom/server').renderToStaticMarkup;let patch;const orig=m._load;m._load=function(n,...a){if(n==='@/lib/auth')return {requireAuthenticatedUser:async()=>({user:{id:'mock'},supabase:{from:()=>({update(o){patch=o;return this},eq(){return this},select(){return this},single(){return {data:patch}}})}})};if(n==='@/components/useAuthSession')return {useAuthSession:()=>({session:null,authReady:true})};if(n==='@/components/useGenerateResource')return {useGenerateResource:()=>({resource:{meta:{}}})};if(n.startsWith('@/components/'))return {[n.split('/').pop()]:()=>n.split('/').pop()};return orig.call(this,n,...a)};require.extensions['.tsx']=(mod,p)=>mod._compile(ts.transpile(fs.readFileSync(p,'utf8'),{module:1,target:9,jsx:4}),p);console.log(render(react.createElement(require('./src/app/page.tsx').default)));require('./src/app/api/profile/route.ts').PATCH(new Request('http://localhost',{method:'PATCH',body:JSON.stringify({full_name:'Ana'})})).then(r=>console.log(r.status,patch))"
```

### Lote 18 · salida 0

Estado del detalle e inventario por tamaño.

```powershell
python -c "import importlib.util as u;print([(x,bool(u.find_spec(x))) for x in ['fitz','win32com','docx','PIL']])"; rg -n 'saveWarning|auth|setState|resource' src/components/useGenerateResource.ts; rg -n 'get|eq|order' src/app/api/resources/route.ts; rg -n 'reset|set|authReady' 'src/app/recursos/[id]/page.tsx' | Select-Object -First 25; rg -n 'break|week|while|throw' src/lib/academicCalendar.ts | Select-Object -Last 18; git status --short --branch; git ls-files src | ForEach-Object {if($_ -match '\.tsx?$'){[pscustomobject]@{file=$_; lines=(Get-Content -LiteralPath $_).Length}}} | Sort-Object lines -Descending | Select-Object -First 7
```

### Lote 19 · salida 0

Paginación y errores. Glob literal 001* fallido, corregido en el siguiente lote. No existía docs/auditorias.

```powershell
Get-Content src/app/recursos/page.tsx | Select-Object -Skip 28 -First 30; Get-Content -LiteralPath src/app/recursos/[id]/page.tsx | Select-Object -Skip 118 -First 23; Get-Content src/app/planeadores/page.tsx | Select-Object -Skip 116 -First 30; Get-Content src/services/vertexAiService.ts | Select-Object -Skip 226 -First 10; rg -n 'content|resource_type' supabase/migrations/001* -g '*.sql'; rg -n 'useEffect|set|onChange' src/components/ResourceFilters.tsx | Select-Object -Last 6; Get-Command pdftoppm -ErrorAction SilentlyContinue; Test-Path docs/auditorias; git status --porcelain
```

### Lote 20 · salida 0

67 archivos en src. pdftotext no encontrado. node --check salió 0.

```powershell
rg -n 'content|resource_type' supabase/migrations/001_initial_schema.sql; rg -n 'gemini|generateContent' src/services -g '*Service.ts'; rg -n 'href=|label:' src/components/AppHeader.tsx; rg -n 'auth|test\(|it\(' src/app/api/resources/routes.test.ts; rg -n 'isPreschool|grade|grado' src/services/vertexAiService.ts; git ls-files src | Measure-Object; Get-Command pdftotext | Select-Object Name; node --check .next/standalone/server.js
```

### Lote 21 · salida 0

SQL y paginación. Git limpio.

```powershell
Get-Content src/services/vertexAiService.ts -Tail 17; Get-Content src/lib/academicCalendar.ts | Select-Object -Skip 293 -First 35; rg -n 'grade|grado|content|resource' src/services/export/exportMetadata.ts; Get-Content src/app/api/resources/route.ts | Select-Object -Skip 18 -First 19; Get-Content src/schemas/allResources.ts -First 40; git log -1 --format="%h %G?"; git status --short --branch
```

### Lote 22 · salida 0

Verificación de líneas, rama y hash sin cambios.

```powershell
rg -n 'gemini' SPEC.md; rg -n 'grado:' src/schemas/pedagogicalSchemas.ts; rg -n 'char_length' supabase/migrations/002_auth_profile_trigger.sql; rg -n 'error.message' src/lib/errors.ts; rg -n 'startsWith|label|placeholder' src/components/AuthPanel.tsx; git status --short --branch; git rev-parse HEAD
```

## Verificación de la entrega

Word abrió el DOCX en modo de solo lectura. Se revisaron en memoria las 15 páginas, salida 0. La lectura con python-docx y la prueba de integridad ZIP devolvieron 0. Se verificaron 18 fichas y 18 filas de datos. git diff --exit-code HEAD y git status --short --untracked-files=all mostraron únicamente los tres archivos nuevos del informe y sus evidencias, sin diferencias en archivos rastreados.
