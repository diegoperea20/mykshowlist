import { NextResponse } from "next/server";
import { kshows } from "@/lib/kshows";

/**
 * GET /api/kshows — devuelve el catálogo completo del db (src/db/db.js)
 * como JSON de solo lectura, igual que /api/listanimes en listanime.
 */
export async function GET() {
  try {
    return NextResponse.json(kshows);
  } catch (error) {
    console.error("Error al obtener datos de la base de datos:", error);
    return NextResponse.json({ error: "Error al obtener datos de la base de datos" }, { status: 500 });
  }
}
