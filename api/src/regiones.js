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
  filtros.push("region = ?");
  valores.push(region);
  return region;
}

module.exports = {
  REGIONES,
  REGION_POR_RECETA,
  validarRegion,
  regionDeRegistro,
  agregarFiltroRegion,
};
