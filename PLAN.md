# PLAN: MyKShowList — catálogo de kshows (dark, escala 1–5)

Recrea la app de `listanime` (Next 14, solo lectura) como **MyKShowList** en este proyecto
(Next 16.4 + React 19 + Tailwind v4, `cacheComponents: true`), con **escala de valor 1 a 5**
(estrellas ★) y corrigiendo todos los fallos detectados en el original.

## Alcance
- Solo lectura (sin CRUD), en español.
- `src/db/db.js` se respeta tal cual (el usuario gestiona el contenido y los valores 1–5).
- Mismo look dark de listanime: fondo `#1b1b1b`, cards `#232323`, inputs `#1f1f1f`,
  chips `#2c2c2c`, badge verde/rojo por estado, grid 5→4→3→2→1 columnas.

## Estructura
```
src/
├── app/
│   ├── layout.tsx        Header + children + Footer, metadata "MyKShowList", fondo dark
│   ├── page.tsx          Server component con <Suspense> alrededor del listado (Next 16)
│   └── kshow/[id]/page.tsx  Detalle por ID + generateStaticParams + notFound()
├── components/
│   ├── Header.tsx        Logo + buscador con dropdown de resultados (debounce externo)
│   ├── ListKShows.tsx    'use client': lee useSearchParams, grid 20/página
│   ├── Filters.tsx       Categorías (checkboxes), valor min/max (1–5), orden, estado
│   ├── Pagination.tsx    Botones/enlaces reales con aria-current
│   ├── Stars.tsx         ★★★★☆ (escala 1–5), reutilizable
│   └── Footer.tsx        Crédito
├── lib/
│   └── filters.js        ÚNICA función filtrar+ordenar (fuente de verdad, sin duplicar)
└── db/db.js              (sin tocar)
```

## Funcionalidad (fiel a listanime)
- Filtros sincronizados con la URL:
  `?name=&categories=&minValue=&maxValue=&status=&sortOrder=&page=`
- Buscador en header con resultados instantáneos (imagen + nombre + ★).
- Cards: imagen next/image + nombre + ★valor/5.
- Detalle: imagen grande, badge de estado (verde "En emisión"/rojo "Finalizado"),
  chips de categorías, descripción, ★valor/5.

## Correcciones sobre listanime
1. Lógica de filtrado única (`lib/filters.js`) compartida por lista/header, con useMemo.
2. Búsqueda con debounce (~250 ms) + router.replace (sin llenar historial); sin onKeyPress.
3. page.tsx server + <Suspense> alrededor de componente cliente con useSearchParams
   (reemplaza el dynamic(..., {ssr:false}) inválido; obligatorio con cacheComponents).
4. Detalle por /kshow/[id] (no por nombre) con notFound() para IDs inexistentes.
5. Paginación con button/Link accesibles (no spans, sin teclado roto).
6. Estado vacío "No se encontraron kshows"; paginación oculta con 0 resultados.
7. Valor limitado a la escala 1–5; inputs controlados y validados.
8. Accesibilidad: useId en checkboxes, labels reales, aria-labels en selects/botones.
9. next/image en TODAS las imágenes (remotePatterns en next.config.ts, ratio póster 2:3,
   object-cover, fallback si falla la carga).
10. Tailwind v4 con paleta dark en variables (sin CSS global colisionante).
11. Sin APIs deprecadas; sin mutación de e.target.value.

## Validación
- `npm run lint` y `next build` al finalizar sin errores.
