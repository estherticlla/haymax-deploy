const test = require("node:test");
const assert = require("node:assert/strict");
const {
  REGIONES,
  REGION_POR_RECETA,
  validarRegion,
  regionDeRegistro,
  agregarFiltroRegion,
} = require("../src/regiones");
const { cargarPlatosPeruanos, platos } = require("../src/platos-peruanos");

test("solo acepta los tres valores estables y rechaza etiquetas como valores API", () => {
  assert.deepEqual(REGIONES, ["costa", "sierra", "selva"]);
  assert.equal(validarRegion("costa"), "costa");
  assert.equal(validarRegion(null), null);
  assert.throws(() => validarRegion("Costa"), /region debe ser/);
});

test("el registro nuevo requiere región y la solicitud antigua no deriva una", () => {
  assert.equal(regionDeRegistro({ region: "selva" }), "selva");
  assert.equal(regionDeRegistro({ distrito: "Surquillo" }), null);
  assert.throws(() => regionDeRegistro({}), /region es obligatoria/);
});

test("el filtro regional usa igualdad exacta y excluye recetas sin región", () => {
  const filtros = ["publica = TRUE"];
  const valores = [];
  agregarFiltroRegion(filtros, valores, "sierra");
  assert.deepEqual(filtros, ["publica = TRUE", "region = ?"]);
  assert.deepEqual(valores, ["sierra"]);
  assert.throws(() => agregarFiltroRegion([], [], "andina"), /region debe ser/);
});

test("el seed solo clasifica los once platos aprobados", async () => {
  assert.deepEqual(Object.keys(REGION_POR_RECETA).sort(), [
    "REC-CEVICHE",
    "REC-HUANCAINA",
    "REC-PE-CAUSA",
    "REC-PE-CHORITOS",
    "REC-PE-HUATIA",
    "REC-PE-INCHICAPI",
    "REC-PE-JUANE",
    "REC-PE-PACHAMANCAOLLA",
    "REC-PE-PATASCA",
    "REC-PE-SOPASECA",
    "REC-PE-TACACHO",
  ]);

  const inserciones = [];
  const tx = {
    get: async (sql, ...args) => {
      if (sql.includes("INSERT INTO recetas")) {
        inserciones.push(args);
        return { id: args[0] };
      }
      if (sql.includes("SELECT categoria, unidad_medida_base")) return null;
      if (sql.includes("SELECT id FROM catalogo_productos")) return { id: 1 };
      throw new Error(`Consulta no esperada en prueba: ${sql}`);
    },
    run: async () => ({ changes: 1 }),
  };
  await cargarPlatosPeruanos(tx, 7);
  const porId = new Map(inserciones.map((args) => [args[0], args]));
  assert.equal(porId.size, platos.length);
  assert.equal(porId.get("REC-PE-CAUSA")[7], "costa");
  assert.equal(porId.get("REC-PE-JUANE")[7], "selva");
  assert.equal(porId.get("REC-PE-ARROZPOLLO")[7], null);
});
