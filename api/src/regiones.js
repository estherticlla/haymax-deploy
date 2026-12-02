const REGIONES = Object.freeze(["costa", "sierra", "selva"]);

const REGION_POR_RECETA = Object.freeze({
  "REC-CEVICHE": "costa",
  "REC-HUANCAINA": "sierra",
  "REC-PE-CAUSA": "costa",
  "REC-PE-JUANE": "selva",
  "REC-PE-PATASCA": "sierra",
  "REC-PE-PACHAMANCAOLLA": "sierra",
  "REC-PE-CHORITOS": "costa",
  "REC-PE-SOPASECA": "costa",
  "REC-PE-TACACHO": "selva",
  "REC-PE-INCHICAPI": "selva",
  "REC-PE-HUATIA": "sierra",
});

function validarRegion(value, { nullable = true } = {}) {
  if (nullable && (value == null || value === "")) return null;
  if (typeof value !== "string" || !REGIONES.includes(value)) {
    throw new Error("region debe ser costa, sierra o selva");
  }
  return value;
}

function normalizarRegiones(value) {
  const valores = Array.isArray(value)
    ? value
    : value == null || value === ""
      ? []
      : [value];
  return [...new Set(valores.map((region) => validarRegion(region, { nullable: false })))];
}

function regionesDeReceta(recetaId) {
  return normalizarRegiones(REGION_POR_RECETA[recetaId]);
}

function regionDeRegistro(body) {
  if (Object.prototype.hasOwnProperty.call(body, "region")) {
    return validarRegion(body.region, { nullable: false });
  }
  if (Object.prototype.hasOwnProperty.call(body, "distrito")) return null;
  throw new Error("region es obligatoria");
}

function agregarFiltroRegion(filtros, valores, value) {
  const region = validarRegion(value);
  if (!region) return null;
  filtros.push(`(
    EXISTS (
      SELECT 1 FROM receta_regiones rr
      WHERE rr.receta_id = recetas.id AND rr.region = ?
    )
    OR (
      NOT EXISTS (
        SELECT 1 FROM receta_regiones rr
        WHERE rr.receta_id = recetas.id
      )
      AND (recetas.region = ? OR recetas.region IS NULL)
    )
  )`);
  valores.push(region, region);
  return region;
}

async function adjuntarRegiones(recetas, consulta) {
  const lista = Array.isArray(recetas) ? recetas : [];
  if (!lista.length) return [];
  const ids = [...new Set(lista.map((receta) => receta.id))];
  const placeholders = ids.map(() => "?").join(", ");
  const asociaciones = await consulta.all(
    `SELECT receta_id, region
     FROM receta_regiones
     WHERE receta_id IN (${placeholders})
     ORDER BY region`,
    ...ids
  );
  const porReceta = new Map();
  for (const asociacion of asociaciones) {
    const id = String(asociacion.receta_id);
    if (!porReceta.has(id)) porReceta.set(id, []);
    porReceta.get(id).push(asociacion.region);
  }
  return lista.map((receta) => ({
    ...receta,
    regiones: porReceta.get(String(receta.id)) || (receta.region ? [receta.region] : []),
  }));
}

module.exports = {
  REGIONES,
  REGION_POR_RECETA,
  validarRegion,
  normalizarRegiones,
  regionesDeReceta,
  regionDeRegistro,
  agregarFiltroRegion,
  adjuntarRegiones,
};
