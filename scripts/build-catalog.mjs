import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const csvPath = path.resolve(root, "../vti-database-system/catalogo_dic_2026_skus.csv");
const outPath = path.resolve(root, "src/data/valmarti-products-2026.json");

const categorySlug = {
  "Esencias hidrosolubles": "esencias-hidrosolubles",
  "Esencias corazón": "esencias-corazon",
  "Perlas aromáticas": "perlas-aromaticas",
  "Colores en polvo": "colorantes",
  "Tensoactivos y emulsificantes": "tensoactivos-y-emulsificantes",
  "Suavizantes y acondicionadores": "suavizantes-y-acondicionadores",
  "Espesantes y estabilizantes": "espesantes-y-estabilizantes",
  "Aditivos y acabados": "aditivos-y-acabados",
  "Solventes y alcoholes": "solventes-y-alcoholes",
  "Alcalinos, cloro y oxidantes": "alcalinos-cloro-y-oxidantes",
  Desinfectantes: "desinfectantes",
  "Detergentes en polvo": "detergentes-en-polvo",
  "Cubetas y botellas": "cubetas-y-botellas",
  Porrones: "porrones",
  "Tambos y ollas": "tambos-y-ollas",
};

const wholesale = new Set(["Tambo", "Bulto", "Cubeta", "Caja", "Olla", "Cuñete"]);

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (c === '"') {
        quoted = false;
      } else {
        cur += c;
      }
      continue;
    }
    if (c === '"') {
      quoted = true;
      continue;
    }
    if (c === ",") {
      row.push(cur);
      cur = "";
      continue;
    }
    if (c === "\n") {
      row.push(cur.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cur = "";
      continue;
    }
    cur += c;
  }
  if (cur.length || row.length) {
    row.push(cur.replace(/\r$/, ""));
    rows.push(row);
  }
  return rows.filter((item) => item.some((cell) => cell.trim()));
}

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const raw = fs.readFileSync(csvPath, "utf8").replace(/^\uFEFF/, "");
const [header, ...lines] = parseCsv(raw);
const records = lines.map((cells) => {
  const item = {};
  header.forEach((key, index) => {
    item[key] = cells[index] ?? "";
  });
  return item;
});

const grouped = new Map();
for (const row of records) {
  const list = grouped.get(row.id_producto) ?? [];
  list.push(row);
  grouped.set(row.id_producto, list);
}

const usedSlugs = new Map();
const productos = [];

for (const [id, rows] of grouped) {
  const first = rows[0];
  let slug = slugify(first.producto) || slugify(id);
  const seen = usedSlugs.get(slug) ?? 0;
  usedSlugs.set(slug, seen + 1);
  if (seen > 0) slug = `${slug}-${slugify(id)}`;

  const variantes = rows.map((row) => {
    const contenido = Number(row.contenido);
    const precio = Number(row.precio);
    const porUnidad = row.precio_por_unidad === "" ? null : Number(row.precio_por_unidad);
    return {
      sku: row.sku,
      presentacion: row.presentacion,
      contenido,
      unidad: row.unidad,
      precio,
      precio_por_unidad: row.presentacion === "Pieza" ? null : porUnidad,
      mayoreo: wholesale.has(row.presentacion),
      envase_a_cambio: row.envase_a_cambio === "Sí",
      precio_antes_de_iva: row.linea === "Materia prima" || row.linea === "Envases",
    };
  });

  productos.push({
    id,
    slug,
    nombre: first.producto,
    linea: first.linea,
    categoria: first.categoria,
    categoria_slug: categorySlug[first.categoria] ?? slugify(first.categoria),
    clave: first.clave,
    tipo: first.tipo,
    precio_desde: Math.min(...variantes.map((item) => item.precio)),
    variantes,
  });
}

const catalog = {
  moneda: "MXN",
  actualizacion: "Octubre y noviembre de 2026",
  productos,
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(catalog)}\n`);
console.log(`Catálogo: ${productos.length} productos, ${records.length} SKU`);
const colorantes = productos.filter((item) => item.categoria_slug === "colorantes").map((item) => item.slug);
console.log("colorantes", colorantes.join(", "));
const dupes = [...usedSlugs].filter(([, count]) => count > 1);
console.log("slugs repetidos", dupes);
