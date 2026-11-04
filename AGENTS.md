<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# MyKShowList

Catálogo web de **kshows (kdramas)** en español, de solo lectura (sin CRUD), inspirado en MyAnimeList / el proyecto hermano `listanime`. Tema dark fijo y valoración en escala **1 a 5** con estrellas fraccionarias (★, admite decimales como `3.5`).

## Stack

- **Next.js 16.4 (App Router, Turbopack, React 19.3)** con `cacheComponents: true`, `partialPrefetching`, React Compiler (`reactCompiler: true`) y `experimental.agentFeedback`.
- **Tailwind CSS v4** (`@import "tailwindcss"`), paleta dark definida en variables CSS (ver `src/app/globals.css`).
- TypeScript estricto, alias de rutas `@/*` → `./src/*`.
- Sin dependencias de estado, sin base de datos y sin backend: todos los datos viven en un módulo JS.

## Datos: `src/db/db.js`

- Array exportado por defecto. Cada entrada:
  ```js
  {
    id: 1,                  // number único — la URL de detalle usa ESTE id
    name: "…",              // string
    image: "https://…",     // URL del póster (cualquier host https; next/image acepta todos por remotePatterns)
    value: 5,               // number en escala 1–5 (admite decimales; se limita a [1,5])
    category: ["Romance", "Drama"],  // array de strings
    description: "…",       // string en español
    status: "Finalizado"    // string; badge verde si NO contiene "finalizado", rojo si lo contiene
  }
  ```
- **Escala de valor: 1–5** (NO 0–10, a diferencia de listanime).
- El usuario gestiona el contenido de este archivo a mano; el código no lo modifica ni asume entradas fijas (filtros y estados se derivan automáticamente del array).
- No se exporta ningún tipo desde `db.js`; el tipado vive en `src/lib/kshows.ts` (`interface KShow`).

## Modelo y lógica: `src/lib/`

- `kshows.ts` — única fuente de lógica de datos:
  - `filterKShows(params)`: **única** función de filtrado + orden (los componentes solo la consumen; no duplicar lógica). Busca sin tildes (`normalizeText`, "accion" encuentra "Acción"), nunca muta el array del db.
  - `parseValue($)` / `readFilterParams($)` / `parseCategories` / `parseSortOrder`: lecturas **validadas** de la URL. Los valores se acotan a la escala 1–5 (aceptan decimales, redondeo a 2).
  - `getAllCategories()` / `getAllStatuses()` derivados del db en runtime.
  - Constantes: `MIN_VALUE = 1`, `MAX_VALUE = 5`, `ITEMS_PER_PAGE = 20`, orden `SORT_ORDERS` (`""` | `nameAsc` | `nameDesc` | `valueAsc` | `valueDesc`).
- `params.ts` — hook `useParamUpdater()`: escribe/elimina parámetros de la URL con `router.replace(..., { scroll: false })` (no `push`; no llena el historial). `null` o `""` eliminan el parámetro. Por defecto borra `page` al cambiar un filtro.
- `useDebouncedValue.ts` — debounce genérico (usado por la búsqueda del header, 250 ms).

## Parámetros de URL (estado de la lista)

`/?name=&categories=a,b&minValue=1.5&maxValue=4&status=Finalizado&sortOrder=valueDesc&page=2`

- Todos opcionales; vacío/ausente = sin filtro. Sync bidireccional: los UI escriben con `useParamUpdater` y leen con `useSearchParams`.
- En la URL se usan claves en inglés (`name`, `minValue`, `maxValue`, `status`, `sortOrder`, `page`); el filtro `status` guarda el texto del db tal cual.

## Rutas y convenciones Next 16 (importantes)

- `src/app/layout.tsx` — arma Header + children + Footer; `lang="es"`; metadata base "MyKShowList". `Header` usa `useSearchParams` → está envuelto en `<Suspense>` (obligatorio con `cacheComponents`).
- `src/app/page.tsx` — shell server síncrono con `<Suspense>` + skeleton alrededor de `ListKShows` (que lee `useSearchParams`). **Nunca** `await searchParams` fuera de un Suspense en esta app.
- `src/app/kshow/[id]/page.tsx` — detalle por **id numérico en la URL** (NO por nombre). `generateStaticParams` pre-genera una página por entrada del db; `notFound()` para ids ausentes. `await params` ocurre **dentro** de `<Suspense>` (`KShowDetail`), el shell es síncrono. Cambiar el db requiere regenerar prerender en build; rutas nuevas funcionan igual en dev sin config.
- Con `cacheComponents` activo: nada de `dynamic(..., { ssr: false })` ni hooks de navegación fuera de límites de Suspense. Si Next avisa "URL data outside of Suspense", el patrón correcto es el de `kshow/[id]/page.tsx`.
- **API pública (solo lectura, espejo de listanime):** Route Handlers GET en `src/app/api/` — `/api/kshows` (catálogo completo), `/api/kshows/[id]` (por id numérico, 404 si no existe), `/api/search/[name]` (usa `normalizeText`, sin resultados → `[]`). Devuelven JSON plano de `kshows` con `NextResponse.json`; errores como `{ error }` con status. La UI **no los consume** (sigue importando el db directo vía `kshows.ts`). No añadir escrituras (el proyecto es read-only).

## Componentes: `src/components/`

- `Header.tsx` — buscador sticky con dropdown de máx. 8 sugerencias (Póster + nombre + estrellas). Debounce 250 ms → `useParamUpdater`. Sincroniza su input con el parámetro `name` usando el patrón de "estado ajustado durante el render" (ver prohibido setState en effects en el lint de react-hooks v6).
- `ListKShows.tsx` — grid responsivo de cards (**2 phone → 3 sm → 4 laptop → 5 desktop → 6 TV/2xl**, nunca 1 columna), paginación sobre `ITEMS_PER_PAGE`, página acotada a `1..totalPages` (sin loops de effect), texto con número de resultados (`aria-live="polite"`) y estado vacío "No se encontraron kshows". El `sizes` del `Poster` debe coincidir siempre con el grid.
- `Filters.tsx` — panel plegable: chips de categorías (checkbox), **inputs de texto sanitizados** Valor mínimo/máximo (`sanitizeValueInput`: 1 entero + hasta 2 decimales; commit con `onBlur`/Enter vía `commitValue`, limitado a 1–5), selects Estado y Orden, botón "Limpiar filtros" y contador de filtros activos. Los valores de los selects se normalizan a string SIEMPRE (React prohíbe `value={null}` en selects controlados).
- `Pagination.tsx` — enlaces reales con `aria-current="page"`, enlaces prev/next, elipses.
- `Stars.tsx` — ★ escala 1–5 con **relleno fraccionario** (value 3.5 → 3 llenas + media). `showValue` muestra el número solo ("5", "3.5") sin "/5".
- `Poster.tsx` — `"use client"`; `next/image` con `fill` + `object-cover`, proporción 2:3 por CSS del contenedor, `onError` → placeholder 🎬. Úsalo para TODA imagen externa (nada de `<img>` crudo).
- `Footer.tsx` — crédito del autor.

## Estilos

- Dark fijo en `globals.css` vía `:root` + `@theme inline`: `--background #1b1b1b`, `--card #232323`, `--panel #1f1f1f`, `--chip #2c2c2c`, `--border #333`, `--accent #4a90d9`, `--star #f5c04a`, `--ok #2ecc71`, `--danger #e74c3c`, `--muted #a3a3a3`. Utilidades: `bg-card`, `bg-panel`, `text-muted`, `text-star`, `text-accent`, etc.
- Badge de estado: `bg-ok/15 text-ok` (en emisión) / `bg-danger/15 text-danger` (contiene "Finalizado").
- `scroll-thin` para scrollbars finos en dropdowns/panel de categorías.
- No magic colors fuera de esas variables; no CSS global adicional salvo en `globals.css`.

## Comandos

- `npm run dev` — servidor de desarrollo (Turbopack; sin `--turbopack`, es default en v16).
- `npm run build` / `npm run start` — build y servir. Debe pasar con 0 errores (validar tras cualquier cambio, junto con lint).
- `npm run lint` — ESLint flat config (`eslint-config-next` 16 + reglas nuevas de react-hooks: no setState en effects, useMemo con función inline, etc.).

## Reglas para agentes

1. Mantener la lógica de filtrado/parseo SOLO en `src/lib/kshows.ts`; los componentes consumen.
2. Cambios de db no tocan código: la UI se adapta sola (categorías/estados/ids).
3. Escala fija 1–5: cualquier validación nueva debe respetarla.
4. Español para todos los textos de UI.
5. Al terminar una tarea: correr `npm run lint` y `npm run build` y dejar ambos en verde.

