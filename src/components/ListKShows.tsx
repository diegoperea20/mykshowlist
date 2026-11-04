"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Filters from "@/components/Filters";
import Pagination from "@/components/Pagination";
import Poster from "@/components/Poster";
import Stars from "@/components/Stars";
import { filterKShows, ITEMS_PER_PAGE, readFilterParams } from "@/lib/kshows";

/** Listado principal: grid de cards con filtros y paginación de 20 por página. */
export default function ListKShows() {
  const searchParams = useSearchParams();
  const params = useMemo(() => readFilterParams(searchParams), [searchParams]);
  const filtered = useMemo(() => filterKShows(params), [params]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(
    Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1),
    totalPages,
  );
  const visible = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <div>
      <Filters />

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-border bg-panel px-6 py-16 text-center">
          <span className="text-4xl" aria-hidden>
            🔎
          </span>
          <h2 className="text-lg font-semibold">No se encontraron kshows</h2>
          <p className="text-sm text-muted">Prueba con otros filtros o limpia la búsqueda.</p>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-muted" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "kshow" : "kshows"} · página {currentPage} de{" "}
            {totalPages}
          </p>
          {/* Responsive: 2 cols phone / 3 sm-md / 4 laptop / 5 desktop (máx). */}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {visible.map((kshow, index) => (
              <li
                key={kshow.id}
                className="group overflow-hidden rounded-lg bg-card shadow transition hover:shadow-lg hover:ring-1 hover:ring-accent/50"
              >
                <Link
                  href={`/kshow/${kshow.id}`}
                  /* overflow-hidden recorta el zoom dentro del área del póster
                     (efecto "zoom in place", igual que listanime). */
                  className="block overflow-hidden"
                  aria-label={`Ver ${kshow.name}`}
                >
                  <Poster
                    src={kshow.image}
                    alt={kshow.name}
                    className="aspect-[2/3] w-full rounded-none transition-transform duration-300 ease-out hover:scale-105 motion-reduce:transform-none"
                    sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                    /* Las primeras cards están above the fold en cualquier dispositivo
                       (2 filas en phone de 2 columnas, primera fila en desktop); cargarlas
                       eager + fetchpriority alta evita el aviso de LCP de next/image. */
                    priority={index < 4}
                  />
                </Link>
                <div className="p-2 text-center sm:p-3">
                  <h3 className="truncate text-sm font-semibold" title={kshow.name}>
                    <Link href={`/kshow/${kshow.id}`} className="transition-colors hover:text-accent">
                      {kshow.name}
                    </Link>
                  </h3>
                  <div className="mt-1 flex items-center justify-center gap-1.5">
                    <Stars value={kshow.value} showValue />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Pagination currentPage={currentPage} totalPages={totalPages} />
    </div>
  );
}
