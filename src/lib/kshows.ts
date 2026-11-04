import db from "@/db/db";

export interface KShow {
  id: number;
  name: string;
  image: string;
  /** Valoración de 1 a 5 */
  value: number;
  category: string[];
  description: string;
  status: string;
}

/** Fuente de datos: src/db/db.js (el usuario gestiona el contenido). */
export const kshows = db as unknown as KShow[];

export const MIN_VALUE = 1;
export const MAX_VALUE = 5;
export const ITEMS_PER_PAGE = 20;

export const SORT_ORDERS = ["", "nameAsc", "nameDesc", "valueAsc", "valueDesc"] as const;
export type SortOrder = (typeof SORT_ORDERS)[number];

export interface FilterParams {
  name?: string;
  categories?: string[];
  minValue?: number | null;
  maxValue?: number | null;
  status?: string;
  sortOrder?: SortOrder;
}

/** Normaliza texto para búsquedas (minúsculas y sin tildes: "accion" encuentra "Acción"). */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function parseSortOrder(value: string | null): SortOrder {
  return (SORT_ORDERS as readonly string[]).includes(value ?? "") ? (value as SortOrder) : "";
}

/** Parsea un valor de la escala 1–5 desde la URL (acepta decimales: 3.5). */
export function parseValue(value: string | null): number | null {
  if (!value) return null;
  const n = Number.parseFloat(value);
  if (!Number.isFinite(n)) return null;
  const clamped = Math.min(Math.max(n, MIN_VALUE), MAX_VALUE);
  return Math.round(clamped * 100) / 100;
}

export function parseCategories(value: string | null): string[] {
  return value ? value.split(",").filter(Boolean) : [];
}

/** Lee y valida todos los parámetros de filtro desde un URLSearchParams. */
export function readFilterParams(sp: URLSearchParams): FilterParams {
  return {
    name: sp.get("name") ?? "",
    categories: parseCategories(sp.get("categories")),
    minValue: parseValue(sp.get("minValue")),
    maxValue: parseValue(sp.get("maxValue")),
    status: sp.get("status") ?? "",
    sortOrder: parseSortOrder(sp.get("sortOrder")),
  };
}

/**
 * ÚNICA lógica de filtrado + orden (los componentes solo la consumen).
 * No muta el array original (a diferencia de la implementació original).
 */
export function filterKShows({
  name = "",
  categories = [],
  minValue = null,
  maxValue = null,
  status = "",
  sortOrder = "",
}: FilterParams): KShow[] {
  const query = normalizeText(name.trim());
  const selected = new Set(categories);

  const result = kshows.filter((k) => {
    if (query && !normalizeText(k.name).includes(query)) return false;
    if (selected.size > 0 && !k.category.some((c) => selected.has(c))) return false;
    if (minValue !== null && k.value < minValue) return false;
    if (maxValue !== null && k.value > maxValue) return false;
    if (status && k.status !== status) return false;
    return true;
  });

  switch (sortOrder) {
    case "nameAsc":
      result.sort((a, b) => a.name.localeCompare(b.name, "es"));
      break;
    case "nameDesc":
      result.sort((a, b) => b.name.localeCompare(a.name, "es"));
      break;
    case "valueAsc":
      result.sort((a, b) => a.value - b.value || a.name.localeCompare(b.name, "es"));
      break;
    case "valueDesc":
      result.sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, "es"));
      break;
    default:
      result.sort((a, b) => a.id - b.id);
  }

  return result;
}

/** Todas las categorías únicas, ordenadas alfabéticamente. */
export function getAllCategories(): string[] {
  return [...new Set(kshows.flatMap((k) => k.category))].sort((a, b) =>
    a.localeCompare(b, "es"),
  );
}

/** Todos los estados únicos tal cual aparecen en el db. */
export function getAllStatuses(): string[] {
  return [...new Set(kshows.map((k) => k.status))];
}
