"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

/** Paginación accesible: enlaces reales con aria-current (a diferencia de los <span> del original). */
export default function Pagination({ currentPage, totalPages }: PaginationProps) {
  const searchParams = useSearchParams();

  function buildHref(page: number): string {
    const sp = new URLSearchParams(searchParams.toString());
    if (page <= 1) sp.delete("page");
    else sp.set("page", String(page));
    const qs = sp.toString();
    return qs ? `/?${qs}` : "/";
  }

  if (totalPages <= 1) return null;

  const base = "flex h-9 min-w-9 items-center justify-center rounded-lg border border-border bg-panel px-2 text-sm transition-colors hover:border-accent hover:text-accent";
  const current = `${base} border-accent bg-accent text-white hover:border-accent hover:text-white`;
  const disabled = `${base} cursor-not-allowed opacity-40`;

  const delta = 2;
  const middle: number[] = [];
  for (
    let i = Math.max(2, currentPage - delta);
    i <= Math.min(totalPages - 1, currentPage + delta);
    i++
  ) {
    middle.push(i);
  }
  const showLeftGap = currentPage - delta > 2;
  const showRightGap = currentPage + delta < totalPages - 1;

  const prevLabel = (
    <span aria-hidden>
      <span aria-hidden className="hidden sm:inline">
        ‹&nbsp;Anterior
      </span>
      <span className="sm:hidden">‹</span>
    </span>
  );
  const nextLabel = (
    <span aria-hidden>
      <span aria-hidden className="hidden sm:inline">
        Siguiente&nbsp;›
      </span>
      <span className="sm:hidden">›</span>
    </span>
  );

  return (
    <nav aria-label="Paginación" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {currentPage > 1 ? (
        <Link href={buildHref(currentPage - 1)} className={base} aria-label="Página anterior">
          {prevLabel}
        </Link>
      ) : (
        <span className={disabled} aria-hidden>
          {prevLabel}
        </span>
      )}

      <Link
        href={buildHref(1)}
        className={currentPage === 1 ? current : base}
        aria-current={currentPage === 1 ? "page" : undefined}
      >
        1
      </Link>

      {showLeftGap && (
        <span aria-hidden className="px-1 text-muted">
          …
        </span>
      )}

      {middle.map((page) => (
        <Link
          key={page}
          href={buildHref(page)}
          className={page === currentPage ? current : base}
          aria-current={page === currentPage ? "page" : undefined}
        >
          {page}
        </Link>
      ))}

      {showRightGap && (
        <span aria-hidden className="px-1 text-muted">
          …
        </span>
      )}

      {totalPages > 1 && (
        <Link
          href={buildHref(totalPages)}
          className={currentPage === totalPages ? current : base}
          aria-current={currentPage === totalPages ? "page" : undefined}
        >
          {totalPages}
        </Link>
      )}

      {currentPage < totalPages ? (
        <Link href={buildHref(currentPage + 1)} className={base} aria-label="Página siguiente">
          {nextLabel}
        </Link>
      ) : (
        <span className={disabled} aria-hidden>
          {nextLabel}
        </span>
      )}
    </nav>
  );
}
