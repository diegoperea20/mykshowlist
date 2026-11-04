"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type ParamUpdates = Record<string, string | null>;

interface UpdateOptions {
  /** Elimina el parámetro `page` al actualizar filtros (default: true). */
  resetPage?: boolean;
}

/**
 * Colgador de parámetros de la URL. Escribir `null` elimina el parámetro;
 * la cadena vacía también (evita `?name=` en la URL).
 */
export function useParamUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return useCallback(
    (updates: ParamUpdates, { resetPage = true }: UpdateOptions = {}) => {
      const sp = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          sp.delete(key);
        } else {
          sp.set(key, value);
        }
      }
      if (resetPage) sp.delete("page");
      // `replace` para no llenar el historial con cada cambio de filtro
      const qs = sp.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );
}
