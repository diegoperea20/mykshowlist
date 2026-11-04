import { NextResponse } from "next/server";
import { kshows, normalizeText } from "@/lib/kshows";

/**
 * GET /api/search/[name] — búsqueda insensible a mayúsculas y tildes
 * ("accion" encuentra "Acción"), igual que la UI. Sin resultados → [].
 */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  try {
    const { name } = await params;
    const decoded = decodeURIComponent(name ?? "");

    if (!decoded || decoded.trim() === "") {
      return NextResponse.json({ error: "El parámetro name es requerido" }, { status: 400 });
    }

    const searchTerm = normalizeText(decoded.trim());
    const results = kshows.filter((kshow) => normalizeText(kshow.name).includes(searchTerm));

    return NextResponse.json(results);
  } catch (error) {
    console.error("Error en la búsqueda:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
