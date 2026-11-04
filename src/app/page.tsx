import { Suspense } from "react";
import ListKShows from "@/components/ListKShows";

/** Skeleton mientras se resuelven los searchParams (evita el "Cargando…" del original). */
function SkeletonGrid() {
  return (
    <div
      aria-hidden
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
    >
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className="animate-pulse rounded-lg bg-card">
          <div className="aspect-[2/3] w-full rounded-lg bg-card" />
          <div className="mx-auto my-3 h-3 w-2/3 rounded bg-border" />
          <div className="mx-auto mb-3 h-3 w-1/3 rounded bg-border" />
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <h1 className="sr-only">MyKShowList — Lista de kshows</h1>
      <Suspense fallback={<SkeletonGrid />}>
        <ListKShows />
      </Suspense>
    </main>
  );
}
