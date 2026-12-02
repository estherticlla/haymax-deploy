export const REGIONES = Object.freeze([
  { value: "costa", label: "Costa" },
  { value: "sierra", label: "Sierra" },
  { value: "selva", label: "Selva" },
]);

export function esRegion(value) {
  return REGIONES.some((region) => region.value === value);
}

export function etiquetaRegion(value) {
  return REGIONES.find((region) => region.value === value)?.label || "";
}

export function valorDeEtiquetaRegion(label) {
  return REGIONES.find((region) => region.label === label)?.value || null;
}

export function recetaAplicaARegion(receta, region) {
  if (!esRegion(region)) return true;
  const regiones = Array.isArray(receta && receta.regiones) && receta.regiones.length
    ? receta.regiones
    : receta && receta.region
      ? [receta.region]
      : [];
  return regiones.length === 0 || regiones.includes(region);
}
