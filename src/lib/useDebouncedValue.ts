"use client";

import { useEffect, useState } from "react";

/** Devuelve `value` con un retardo de `delay` ms (para no escribir en la URL por cada tecla). */
export function useDebouncedValue<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
