import { NextResponse } from "next/server";
import { kshows } from "@/lib/kshows";

/**
 * GET /api/kshows/[id] — busca por id numérico (la URL de detalle usa ESTE id).
 * 200 con el objeto, 404 si no existe.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const numId = Number.parseInt(id, 10);
    const kshow = Number.isFinite(numId) ? kshows.find((k) => k.id === numId) : undefined;

    if (kshow) {
      return NextResponse.json(kshow);
    }
    return NextResponse.json({ error: "Kshow no encontrado" }, { status: 404 });
  } catch (error) {
    console.error("Error al obtener el elemento de la base de datos:", error);
    return NextResponse.json({ error: "Error al obtener el elemento de la base de datos" }, { status: 500 });
  }
}
