interface StarsProps {
  value: number;
  /** Máximo de la escala (1–5 por defecto). */
  max?: number;
  className?: string;
  /** Muestra el valor numérico junto a las estrellas (p. ej. "5" o "3.5"). */
  showValue?: boolean;
}

/**
 * Valoración con estrellas (escala 1–5) con relleno fraccionario:
 * value 3.5 → 3 estrellas llenas + media estrella.
 */
export default function Stars({ value, max = 5, className = "", showValue = false }: StarsProps) {
  const numeric = typeof value === "number" ? value : Number(value) || 0;
  const clamped = Math.min(Math.max(numeric, 0), max);
  const percent = (clamped / max) * 100;
  const rounded = Math.round(numeric * 10) / 10;
  const display = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);

  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap leading-none ${className}`}
      role="img"
      aria-label={`${display} de ${max} estrellas`}
    >
      {/* Relleno por superposición: capa dorada recortada al % del valor */}
      <span aria-hidden className="relative inline-block whitespace-nowrap">
        <span className="text-[#555555]">{"★".repeat(max)}</span>
        <span
          className="absolute inset-y-0 left-0 overflow-hidden text-star"
          style={{ width: `${percent}%` }}
        >
          {"★".repeat(max)}
        </span>
      </span>
      {showValue ? <span className="text-muted">{display}</span> : null}
    </span>
  );
}
