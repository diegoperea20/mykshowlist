"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import Poster from "@/components/Poster";
import Stars from "@/components/Stars";
import { kshows, normalizeText } from "@/lib/kshows";
import { useParamUpdater } from "@/lib/params";
import { useDebouncedValue } from "@/lib/useDebouncedValue";

const MAX_SUGGESTIONS = 8;
const DEBOUNCE_MS = 250;

/** Búsqueda con resultados instantáneos (debounce + router.replace, sin llenar el historial). */
export default function Header() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const update = useParamUpdater();

  const urlName = searchParams.get("name") ?? "";
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const debounced = useDebouncedValue(query, DEBOUNCE_MS);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Sincroniza el input si la URL cambia (p. ej. "Limpiar filtros" o volver al inicio).
  // Patrón de "ajuste durante el render" recomendado por React (no produce cascada de renders).
  const [prevUrlName, setPrevUrlName] = useState(urlName);
  if (prevUrlName !== urlName) {
    setPrevUrlName(urlName);
    setQuery(urlName);
  }

  // Escribe el filtro en la URL solo cuando el valor debounced cambia
  useEffect(() => {
    const next = debounced.trim();
    if (pathname !== "/" || next === urlName.trim()) return;
    update({ name: next || null });
  }, [debounced, urlName, pathname, update]);

  // Cierra las sugerencias al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const results = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return [];
    return kshows.filter((k) => normalizeText(k.name).includes(q)).slice(0, MAX_SUGGESTIONS);
  }, [query]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    update({ name: query.trim() || null });
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-4 sm:py-3">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-lg font-extrabold tracking-tight sm:text-xl"
        >
          <Image
            src="/icon.svg"
            alt=""
            aria-hidden
            priority
            unoptimized
            width={28}
            height={32}
            className="h-8 w-7"
          />
          <span>
            My<span className="text-accent">KShow</span>List
          </span>
        </Link>

        <div ref={containerRef} className="relative w-full max-w-md">
          <form onSubmit={handleSubmit} role="search">
            <label htmlFor="header-search" className="sr-only">
              Buscar kshow por nombre
            </label>
            <input
              id="header-search"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(false);
              }}
              placeholder="Buscar kshow…"
              autoComplete="off"
              className="w-full rounded-lg border border-border bg-panel px-4 py-2 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent"
            />
          </form>

          {open && query.trim() && results.length > 0 && (
            <ul className="scroll-thin absolute inset-x-0 top-full z-50 mt-1 max-h-80 overflow-y-auto rounded-lg border border-border bg-panel py-1 shadow-xl">
              {results.map((kshow) => (
                <li key={kshow.id}>
                  <Link
                    href={`/kshow/${kshow.id}`}
                    className="flex items-center gap-3 px-3 py-2 transition-colors hover:bg-chip"
                    onClick={() => setOpen(false)}
                  >
                    <Poster src={kshow.image} alt="" className="h-14 w-10 shrink-0 rounded" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{kshow.name}</span>
                      <Stars value={kshow.value} className="text-xs" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {open && query.trim() && results.length === 0 && (
            <p className="absolute inset-x-0 top-full z-50 mt-1 rounded-lg border border-border bg-panel px-3 py-2 text-sm text-muted shadow-xl">
              Sin resultados para “{query.trim()}”.
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
