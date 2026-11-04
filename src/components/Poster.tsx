"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

interface PosterProps {
  src: string;
  alt: string;
  /** Clases del contenedor (p. ej. `aspect-[2/3] w-full rounded-lg`). */
  className?: string;
  sizes?: ImageProps["sizes"];
  priority?: boolean;
}

/**
 * Póster con next/image en proporción 2:3 (object-cover). Si la imagen está
 * vacía en el db o falla la carga, muestra el póster local "NO DISPONIBLE"
 * (evita el desorden de mezclar <img> con next/image).
 */
export default function Poster({ src, alt, className = "", sizes, priority = false }: PosterProps) {
  const [failed, setFailed] = useState(false);
  const showFallback = !src || failed;

  return (
    <span className={`relative block overflow-hidden rounded bg-chip ${className}`}>
      <Image
        src={showFallback ? "/animeNoAVAILABLE.png" : src}
        alt={alt}
        fill
        sizes={sizes ?? "33vw"}
        priority={priority}
        className={showFallback ? "object-cover opacity-90" : "object-cover"}
        onError={showFallback ? undefined : () => setFailed(true)}
      />
    </span>
  );
}
