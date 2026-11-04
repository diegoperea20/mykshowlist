"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  getAllCategories,
  getAllStatuses,
  MAX_VALUE,
  MIN_VALUE,
  readFilterParams,
  SORT_ORDERS,
  type SortOrder,
} from "@/lib/kshows";
import { useParamUpdater } from "@/lib/params";

const SORT_LABELS: Record<SortOrder, string> = {
  "": "Por defecto",
  nameAsc: "Nombre (A → Z)",
  nameDesc: "Nombre (Z → A)",
  valueAsc: "Valor (menor a mayor)",
  valueDesc: "Valor (mayor a menor)",
};

const selectClass =
  "w-full cursor-pointer rounded-lg border border-border bg-panel px-3 py-2 text-sm text-foreground outline-none focus:border-accent";

/** Filtros (categorías, valor 1–5, estado, orden) sincronizados con la URL. */
export default function Filters() {
  const searchParams = useSearchParams();
  const update = useParamUpdater();
  const [open, setOpen] = useState(false);

  const categories = useMemo(() => getAllCategories(), []);
  const statuses = useMemo(() => getAllStatuses(), []);
  const params = useMemo(() => readFilterParams(searchParams), [searchParams]);
  const selected = params.categories ?? [];

  const activeCount =
    selected.length +
    (params.minValue !== null ? 1 : 0) +
    (params.maxValue !== null ? 1 : 0) +
    (params.status ? 1 : 0) +
    (params.sortOrder ? 1 : 0) +
    (params.name ? 1 : 0);

  // Valores de los <select> normalizados a string SIEMPRE (React exige que un
  // select controlado nunca reciba null; "" limpia la selección).
  const minValueSelected = params.minValue === null || params.minValue === undefined ? "" : String(params.minValue);
  const maxValueSelected = params.maxValue === null || params.maxValue === undefined ? "" : String(params.maxValue);
  const statusSelected = params.status ?? "";
  const sortSelected = params.sortOrder ?? "";

  // Inputs de Valor mínimo/máximo (como listanime): texto sanitizado con
  // decimales permitidos; el filtro se aplica al salir del campo o con Enter.
  const valuesKey = `${minValueSelected}|${maxValueSelected}`;
  const [prevValuesKey, setPrevValuesKey] = useState(valuesKey);
  const [minInput, setMinInput] = useState(minValueSelected);
  const [maxInput, setMaxInput] = useState(maxValueSelected);
  if (prevValuesKey !== valuesKey) {
    setPrevValuesKey(valuesKey);
    setMinInput(minValueSelected);
    setMaxInput(maxValueSelected);
  }

  function toggleCategory(category: string) {
    const next = selected.includes(category)
      ? selected.filter((c) => c !== category)
      : [...selected, category];
    update({ categories: next.length ? next.join(",") : null });
  }

  function clearAll() {
    update({ name: null, categories: null, minValue: null, maxValue: null, status: null, sortOrder: null });
  }

  /** Permitir solo dígitos: 1 entero (escala 1–5) + hasta 2 decimales. */
  function sanitizeValueInput(raw: string): string {
    const cleaned = raw.replace(/[^0-9.,]/g, "").replace(",", ".");
    const [intPart, ...decimalParts] = cleaned.split(".");
    const int = intPart.slice(0, 1);
    if (decimalParts.length === 0) return int;
    const dec = decimalParts.join("").slice(0, 2);
    return `${int}.${dec}`;
  }

  /** Baja el valor del input a la URL (vacío o inválido → se limpia; fuera de 1–5 → se limita). */
  function commitValue(which: "min" | "max") {
    const raw = (which === "min" ? minInput : maxInput).trim();
    const parsed = Number.parseFloat(raw);
    if (raw === "" || !Number.isFinite(parsed)) {
      update({ [which === "min" ? "minValue" : "maxValue"]: null });
      return;
    }
    const clamped = Math.round(Math.min(Math.max(parsed, MIN_VALUE), MAX_VALUE) * 100) / 100;
    update({ [which === "min" ? "minValue" : "maxValue"]: String(clamped) });
  }

  const commitOnEnter = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      event.currentTarget.blur();
    }
  };

  return (
    <section className="mb-8">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="filters-panel"
        className="flex items-center gap-2 rounded-lg border border-border bg-panel px-4 py-2 text-sm font-medium transition-colors hover:border-accent"
      >
        Filtros
        {activeCount > 0 && (
          <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-white">
            {activeCount}
          </span>
        )}
        <span aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>

      {open && (
        <div
          id="filters-panel"
          className="mt-4 grid gap-4 rounded-lg border border-border bg-panel p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <fieldset className="sm:col-span-2 lg:col-span-4">
            <legend className="sr-only">Categorías</legend>
            <div className="scroll-thin flex max-h-40 flex-wrap gap-2 overflow-y-auto pr-1">
              {categories.map((category) => {
                const checked = selected.includes(category);
                return (
                  <label
                    key={category}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      checked
                        ? "border-accent bg-accent text-white"
                        : "border-border bg-chip hover:border-accent"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCategory(category)}
                      className="sr-only"
                    />
                    {category}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label className="flex flex-col gap-1 text-xs text-muted">
            Valor mínimo
            <input
              type="text"
              inputMode="decimal"
              placeholder="1 – 5"
              aria-label="Valor mínimo"
              value={minInput}
              onChange={(event) => setMinInput(sanitizeValueInput(event.target.value))}
              onBlur={() => commitValue("min")}
              onKeyDown={commitOnEnter}
              className="w-full rounded-lg border border-border bg-panel px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs text-muted">
            Valor máximo
            <input
              type="text"
              inputMode="decimal"
              placeholder="1 – 5"
              aria-label="Valor máximo"
              value={maxInput}
              onChange={(event) => setMaxInput(sanitizeValueInput(event.target.value))}
              onBlur={() => commitValue("max")}
              onKeyDown={commitOnEnter}
              className="w-full rounded-lg border border-border bg-panel px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs text-muted">
            Estado
            <select
              value={statusSelected}
              onChange={(event) => update({ status: event.target.value || null })}
              className={selectClass}
            >
              <option value="">Todos</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs text-muted">
            Ordenar por
            <select
              value={sortSelected}
              onChange={(event) => update({ sortOrder: event.target.value || null })}
              className={selectClass}
            >
              {SORT_ORDERS.map((order) => (
                <option key={order} value={order}>
                  {SORT_LABELS[order]}
                </option>
              ))}
            </select>
          </label>

          <div className="flex justify-end sm:col-span-2 lg:col-span-4">
            <button
              type="button"
              onClick={clearAll}
              className="rounded-lg border border-border px-4 py-2 text-sm text-muted transition-colors hover:border-danger hover:text-danger"
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
