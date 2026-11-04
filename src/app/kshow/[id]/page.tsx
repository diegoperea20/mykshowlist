import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Poster from "@/components/Poster";
import Stars from "@/components/Stars";
import { kshows } from "@/lib/kshows";

interface Props {
  params: Promise<{ id: string }>;
}

/** Pre-genera las páginas de cada kshow del db (detalle estático). */
export function generateStaticParams() {
  return kshows.map((kshow) => ({ id: String(kshow.id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const kshow = kshows.find((k) => String(k.id) === id);
  if (!kshow) return { title: "Kshow no encontrado" };
  return {
    title: kshow.name,
    description: kshow.description.slice(0, 150),
  };
}

function DetailSkeleton() {
  return (
    <div className="mt-4 grid gap-6 sm:gap-8 lg:grid-cols-[300px_1fr]" aria-hidden>
      <div className="mx-auto aspect-[2/3] w-full max-w-[240px] animate-pulse rounded-lg bg-card sm:mx-0 sm:max-w-[300px]" />
      <div className="flex flex-col gap-3">
        <div className="h-8 w-2/3 animate-pulse rounded bg-card" />
        <div className="h-5 w-1/3 animate-pulse rounded bg-card" />
        <div className="mt-4 h-20 w-full animate-pulse rounded bg-card" />
      </div>
    </div>
  );
}

/**
 * Ruta por ID (no por nombre): evita fallos con nombres duplicados o
 * caracteres especiales. Los params se consumen DENTRO de <Suspense> para que
 * el shell sea instantáneo en la navegación (requisito de cacheComponents).
 */
async function KShowDetail({ params }: Props) {
  const { id } = await params;
  const kshow = kshows.find((k) => String(k.id) === id);
  if (!kshow) notFound();

  const finalizado = kshow.status.toLowerCase().includes("finalizado");

  return (
    <div className="grid gap-6 sm:gap-8 lg:grid-cols-[300px_1fr]">
      <div className="mx-auto w-full max-w-[240px] self-start sm:mx-0 sm:max-w-[300px]">
        <Poster src={kshow.image} alt={kshow.name} className="aspect-[2/3] w-full" priority />
      </div>

      <div className="min-w-0">
        <h1 className="text-3xl font-extrabold">{kshow.name}</h1>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Stars value={kshow.value} className="text-lg" showValue />
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              finalizado ? "bg-danger/15 text-danger" : "bg-ok/15 text-ok"
            }`}
          >
            {kshow.status}
          </span>
        </div>

        <ul className="mt-5 flex flex-wrap gap-2">
          {kshow.category.map((category) => (
            <li key={category} className="rounded-full bg-chip px-3 py-1 text-xs">
              {category}
            </li>
          ))}
        </ul>

        <h2 className="mt-6 text-sm font-bold uppercase tracking-wide text-muted">Descripción</h2>
        <p className="mt-2 leading-relaxed text-foreground/90">{kshow.description}</p>
      </div>
    </div>
  );
}

export default function KShowPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <Link href="/" className="text-sm text-accent transition-colors hover:underline">
        ← Volver a la lista
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <KShowDetail params={params} />
      </Suspense>
    </main>
  );
}
