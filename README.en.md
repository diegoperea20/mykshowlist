# MyKShowList

Read-only web catalog of **kshows (shows made in South Korea)** in Spanish (Reality Shows, kdramas, etc.), inspired by [listanime](https://listanime-umber.vercel.app/) (sister project). Fixed dark theme and rating on a scale of **1 to 5** with fractional stars (★, supports decimals such as `4.5`).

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

The `src/db/db.js` file acts as the "database" (a manually managed array of kshows). It is exposed as read-only JSON via Next.js Route Handlers (App Router), following the same pattern as listanime:

| Endpoint | Method | Description |
|---|---|---|
| `/api/kshows` | GET | Full catalog (JSON array) |
| `/api/kshows/[id]` | GET | One kshow by **numeric id** (404 if it does not exist) |
| `/api/search/[name]` | GET | Case- and accent-insensitive search (`"accion"` finds `"Acción"`). No results → `[]`; no `name` → 400 |

### Structure of each kshow

```json
{
  "id": 1,
  "name": "Kshow name",
  "image": "https://…",
  "value": 5,
  "category": ["Comedia", "Acción"],
  "description": "…",
  "status": "Finalizado"
}
```

- `id`: number — the detail URL and the API by id use this field.
- `value`: number on a **1–5** scale (supports decimals: `3.5`).
- `status`: string — red badge if the text contains "Finalizado", green otherwise.

### Examples (local and deployed on Vercel)

```bash
curl http://localhost:3000/api/kshows
curl http://localhost:3000/api/kshows/1
curl http://localhost:3000/api/search/Running

```

### 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Diego Ivan Perea Montealegre**

- GitHub: [@diegoperea20](https://github.com/diegoperea20)

---

Created by [Diego Ivan Perea Montealegre](https://github.com/diegoperea20)