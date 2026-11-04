# DESIGN.md — Sistema de diseño de MyKShowList

Referencia visual para agentes de código: colores, tipografía, componentes, responsive y reglas.
Fuente de verdad del tema: `src/app/globals.css`. Ante cualquier duda, prevalece ese archivo.

---

## 1. Principios

- **Tema dark fijo.** No existe modo claro ni switching de tema. No añadir `prefers-color-scheme`.
- **Superficies planas y centradas, sin gradientes** — el look es plano, tipo catálogo (MyAnimeList / listanime).
- Todos los textos de UI en **español**.
- **Prohibido magic colors**: cualquier color nuevo debe entrar como variable en `globals.css` y exponerse en el bloque `@theme inline` para que Tailwind genere la utilidad (`bg-card`, `text-star`, `border-accent`…).
- Opacidades vía `bg-ok/15`, `hover:ring-accent/50`, etc., aceptadas (no crean colores nuevos).

---

## 2. Paleta de colores (`src/app/globals.css`)

Todas definidas en `:root` y mapeadas en `@theme inline` con el prefijo `--color-*`.

| Variable | Hex | Utilidad Tailwind | Uso |
|---|---|---|---|
| `--background` | `#1b1b1b` | `bg-background` | Fondo global de la app y del `<body>` |
| `--foreground` | `#eaeaea` | `text-foreground` | Color de texto principal |
| `--card` | `#232323` | `bg-card` | Fondo de tarjetas del grid, footer, placeholders de skeleton |
| `--panel` | `#1f1f1f` | `bg-panel` | Fondo de paneles: inputs, selects, dropdown del header, botones, paginación |
| `--chip` | `#2c2c2c` | `bg-chip` | Chips de categoría, hover de ítems de dropdown, placeholder del `Poster` |
| `--border` | `#333333` | `border-border` | Bordes de cards, paneles, inputs, botones; separadores de header/footer |
| `--accent` | `#4a90d9` | `bg-accent` `text-accent` `border-accent` `ring-accent` | Acento interactivo: hover/focus, enlaces (logo "KShow", "← Volver"), badge activo de filtros, paginación actual, chip de categoría seleccionado |
| `--star` | `#f5c04a` | `text-star` | Estrellas doradas (valoración 1–5) |
| `--ok` | `#2ecc71` | `bg-ok/15 text-ok` | Badge de estado "En emisión" (texto **sin** "Finalizado") |
| `--danger` | `#e74c3c` | `bg-danger/15 text-danger` | Badge de estado "Finalizado" (texto que **contiene** "Finalizado"); hover destructivo de "Limpiar filtros" |
| `--muted` | `#a3a3a3` | `text-muted` | Texto secundario: descripciones, labels, placeholders, número de resultados, footer, valor numérico de las estrellas |

Colores utilitarios fuera de variables (existentes, no crear más así):

- `#3a3a3a` — thumb del scrollbar fino (`.scroll-thin`, solo en `globals.css`).
- `#555555` — estrellas vacías (capa base en `Stars.tsx`). Si se modifica, mantenerlo visible pero discreto sobre `--card`.

---

## 3. Tipografía

- `<html>` carga **Geist** y **Geist Mono** via `next/font/google` (variables `--font-geist-sans` / `--font-geist-mono`, mapeadas en `@theme inline` como `--font-sans` / `--font-mono`).
- El `<body>` fija su propia pila: `"Helvetica Neue", Helvetica, Arial, sans-serif` (CSS directo en `globals.css`) — font-family efectiva de la app.
- Pesos habituales: `font-extrabold` (logo, título h1 de detalle), `font-semibold` (nombres de card, h2 vacío), `font-medium` (labels/botones), `font-bold` (secciones uppercase).
- Jerarquía:
  - Logo header: `text-lg sm:text-xl font-extrabold tracking-tight`
  - Título detalle (h1): `text-3xl font-extrabold`
  - Nombre card (h3): `text-sm font-semibold truncate`
  - Cuerpo: `text-sm`; secundario: `text-xs text-muted`; secciones uppercase: `text-sm font-bold uppercase tracking-wide text-muted`
- Sin fuentes decorativas; solo peso y tamaño.

---

## 4. Formas, sombras y estados

- **Radios:** `rounded-lg` en cards/paneles/inputs/botones; `rounded-full` en chips, badges e indicador de filtros; `rounded`/`rounded-none` en pósters.
- **Sombra:** cards → `shadow`, hover → `hover:shadow-lg hover:ring-1 hover:ring-accent/50`.
- **Hover (patrón estándar de interacción):** bordes cambian a accent → `hover:border-accent` (botones, inputs, paginación); texto → `hover:text-accent` (enlaces) o `hover:text-danger` para "Limpiar filtros".
- **Focus:** `focus:border-accent outline-none` en inputs/selects/checkbox (nunca `focus:outline-none` sin reemplazo visual).
- **Transiciones:** `transition` / `transition-colors` en la mayoría de interacciones.
- **Animación:** solo `animate-pulse` en skeletons. Sin más animaciones.

---

## 5. Componentes y sus clases canónicas

### Header (`Header.tsx`)
- Barra sticky: `sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur`
- Contenedor: `mx-auto max-w-6xl flex items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-4 sm:py-3`
- Input de búsqueda: `rounded-lg border border-border bg-panel px-4 py-2 text-sm placeholder:text-muted focus:border-accent`
- Dropdown de sugerencias: `absolute inset-x-0 top-full z-50 mt-1 max-h-80 overflow-y-auto rounded-lg border border-border bg-panel py-1 shadow-xl scroll-thin`; ítems con mini-póster `h-14 w-10`, hover `hover:bg-chip`.

### Card del grid (`ListKShows.tsx`)
- `<li>`: `group overflow-hidden rounded-lg bg-card shadow transition hover:shadow-lg hover:ring-1 hover:ring-accent/50`
- Póster: `aspect-[2/3] w-full rounded-none` (proporción 2:3 fija en toda la app).
- Hover del póster (zoom estilo listanime): el `Link` lleva `block overflow-hidden` y el `Poster` `transition-transform duration-300 ease-out hover:scale-105 motion-reduce:transform-none` — el zoom 1.05 se recorta dentro del área del póster ("zoom in place"), se activa solo al pasar por la imagen.
- Bloque de texto: `p-2 text-center sm:p-3`; nombre `truncate`; estrellas centradas con `showValue`.
- Carga: las 4 primeras cards del grid llevan `priority` (above the fold en cualquier dispositivo: 2 filas en phone de 2 columnas, primera fila en desktop); el resto carga lazy. Esto evita el aviso de LCP de next/image (`loading="eager"`). La página de detalle usa `priority` en su póster.
- `sizes` de `next/image` debe reflejar SIEMPRE el grid (ver tabla responsive).

### Badge de estado
- En emisión: `bg-ok/15 text-ok` · Finalizado: `bg-danger/15 text-danger`
- Base: `rounded-full px-3 py-1 text-xs font-semibold`

### Chip de categoría
- `rounded-full bg-chip px-3 py-1 text-xs` (legible) / seleccionado en filtros: `border-accent bg-accent text-white` con `border` y padding `px-3 py-1 text-xs font-medium`, `sr-only` checkbox dentro.

### Inputs y selects (filtros)
- `w-full rounded-lg border border-border bg-panel px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent`
- Labels encima: `text-xs text-muted`; altura táctil ≥ 40px (py-2 + text-sm garantizado).

### Botones
- Primario/filtro: `flex items-center gap-2 rounded-lg border border-border bg-panel px-4 py-2 text-sm font-medium hover:border-accent`
- Destructivo (Limpiar): `rounded-lg border border-border px-4 py-2 text-sm text-muted hover:border-danger hover:text-danger`
- Contador de filtros activos: `rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-white`
- Indicador de plegado: rotación del carácter `▾` con `rotate-180` cuando el panel está abierto.

### Paginación (`Pagination.tsx`)
- Botones: `h-9 min-w-9 rounded-lg border border-border bg-panel px-2 text-sm hover:border-accent hover:text-accent`
- Página actual: mismo base + `border-accent bg-accent text-white hover:border-accent hover:text-white` y `aria-current="page"`; `aria-hidden` en deshabilitados.
- En móvil (<640px) prev/next muestran solo `‹` / `›`; el texto está en `hidden sm:inline`.

### Estrellas (`Stars.tsx`)
- Escala 1–5 (fija en todo el proyecto), relleno fraccionario por superposición: capa base gris `#555555` + capa dorada `text-star` recortada con `width` %.
- `<span role="img" aria-label="X de 5 estrellas">`; valor numérico opcional en `text-muted`.
- En card: tamaño default; en detalle: `text-lg`; en dropdown: `text-xs`.

### Póster (`Poster.tsx`)
- Único componente de imagen autorizado (prohibido `<img>` crudo): `next/image` con `fill` + `object-cover`, contenedor `aspect-[2/3]`, placeholder 🎬 con `onError`.
- Fondo contenedor: `bg-chip`; radio según contexto (`rounded-lg` en detalle/dropdown, `rounded-none` en card).

### Skeletons
- `animate-pulse rounded-lg bg-card` sobre el fondo `bg-background` (grid y detalle).

### Footer (`Footer.tsx`)
- `border-t border-border bg-card px-4 py-6 text-center text-xs text-muted` — línea de crédito del autor.

### Estado vacío
- Panel centrado: `flex flex-col items-center gap-2 rounded-lg border border-border bg-panel px-6 py-16 text-center`, ícono 🔎, título `text-lg font-semibold`, subtítulo `text-sm text-muted`.

---

## 6. Responsive (breakpoints Tailwind, móvil-first)

| Dispositivo | Breakpoint | Grid de cards | Hito |
|---|---|---|---|
| 📱 Phone | base (<640px) | **2 columnas** (nunca 1) | `grid-cols-2` |
| 📱 Phone grande / tablet chico | `sm:` ≥ 640px | 3 | `sm:grid-cols-3` |
| 💻 Tablet / laptop chico | `md:` ≥ 768px | 3 (igual que sm) | — |
| 💻 Laptop | `lg:` ≥ 1024px | 4 | `lg:grid-cols-4` |
| 🖥️ Desktop | `xl:` ≥ 1280px | 5 | `xl:grid-cols-5` |
| 📺 TV / pantallas grandes | `2xl:` ≥ 1536px | 6 | `2xl:grid-cols-6` |

Clase completa del grid: `grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6`

`sizes` sincronizado de `next/image` en el grid:

```
(min-width: 1536px) 16vw, (min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw
```

Otras reglas responsive:

- Gap del grid: `gap-3` en móvil, `gap-4` desde `sm`.
- Header/video espacios: paddings compactos en móvil (`px-3 py-2`) ampliados desde `sm:`.
- Panel de filtros: 1 columna en móvil → `sm:grid-cols-2 lg:grid-cols-4`; chips con `max-h-40 overflow-y-auto scroll-thin`.
- Paginación: prev/next solo con icono en móvil.
- Detalle (`/kshow/[id]`): 1 columna en móvil con póster centrado `max-w-[240px]` → 2 columnas `lg:grid-cols-[300px_1fr]` (póster a 300px).
- Todos los controles interactivos con altura táctil ≥ 40px en móvil.

---

## 7. Contenedores y layout

- `<body>`: `flex min-h-full flex-col`; `<html class="h-full antialiased">`; `lang="es"`.
- Header y página principal: contenedor `mx-auto max-w-6xl px-4` (header `px-3 sm:px-4`).
- Detalle y páginas internas: `mx-auto w-full max-w-5xl flex-1 px-4 py-8`.
- Footer a ancho completo dentro del flujo flex.
- Skeleton del header (Suspense): `h-[57px] border-b border-border` — debe mantenerse aproximado a la altura real de la barra.

---

## 8. Utilidades personalizadas

- `scroll-thin` (solo en `globals.css`): scrollbar webkit de 8px, thumb `#3a3a3a` redondeado, track transparente. Usar en TODO contenedor con scroll interno (dropdowns, chips de categorías).

---

## 9. Checklist para agentes (¿terminaste? revisa esto)

- [ ] ¿Usaste las clases de la tabla de colores arriba y **ningún magic color** (salvo `#3a3a3a` en globals.css)? Si hay color nuevo, va primero en `globals.css` → `@theme inline`.
- [ ] ¿El póster respeta `Poster.tsx` con `aspect-[2/3]` y radio correcto?
- [ ] ¿Cambias el grid? Actualiza también el `sizes` de `next/image` y este documento (tabla responsive).
- [ ] ¿Textos en español?
- [ ] ¿Estados de interacción completos (hover en borde/texto, focus en accent)?
- [ ] ¿Vista móvil verificada (2 columnas, paddings compactos, alturas táctiles ≥ 40px) además de los breakpoints grandes?
- [ ] ¿`npm run lint` y `npm run build` en verde?
