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
