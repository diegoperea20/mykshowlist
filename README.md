# MyKShowList

Catálogo web de **kshows (shows hechos en corea del sur)** en español (Reality Show, kdramas etc.), de solo lectura, inspirado en [listanime](https://listanime-umber.vercel.app/) (proyecto hermano). Tema dark fijo y valoración en escala **1 a 5** con estrellas fraccionarias (★, admite decimales como `4.5`).

<p align="center">
  <img src="README-images/home.png" alt="Step1">
</p>

<p align="center">
  <img src="README-images/cardid.png" alt="Step2">
</p>

<p align="center">
  <img src="README-images/footer.png" alt="Step3">
</p>

<p align="center">
  <img src="README-images/barsearch.png" alt="Step4">
</p>

## Getting Started

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## API

El archivo `src/db/db.js` actúa como "base de datos" (array de kshows gestionado a mano). Se expone como JSON de solo lectura vía Route Handlers de Next.js (App Router), siguiendo el mismo patrón que listanime:

| Endpoint | Método | Descripción |
|---|---|---|
| `/api/kshows` | GET | Catálogo completo (array JSON) |
| `/api/kshows/[id]` | GET | Un kshow por **id numérico** (404 si no existe) |
| `/api/search/[name]` | GET | Búsqueda insensible a mayúsculas y tildes (`"accion"` encuentra `"Acción"`). Sin resultados → `[]`; sin `name` → 400 |

### Estructura de cada kshow

```json
{
  "id": 1,
  "name": "Nombre del kshow",
  "image": "https://…",
  "value": 5,
  "category": ["Comedia", "Acción"],
  "description": "…",
  "status": "Finalizado"
}
```

- `id`: number — la URL de detalle y la API por id usan este campo.
- `value`: number en escala **1–5** (admite decimales: `3.5`).
- `status`: string — badge rojo si el texto contiene "Finalizado", verde si no.

### Ejemplos (local y desplegado en Vercel)

```bash
curl http://localhost:3000/api/kshows
curl http://localhost:3000/api/kshows/1
curl http://localhost:3000/api/search/Running

```

### 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author / Autor

**Diego Ivan Perea Montealegre**

- GitHub: [@diegoperea20](https://github.com/diegoperea20)

---

Created by [Diego Ivan Perea Montealegre](https://github.com/diegoperea20)