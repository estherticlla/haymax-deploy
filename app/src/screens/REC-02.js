import { useRef, useState } from "react";
import { Alert, View, StyleSheet } from "react-native";
import Screen from "../components/Screen";
import Button from "../components/Button";
import IngredientCheckboxRow from "../components/IngredientCheckboxRow";
import * as K from "../components/kit";
import { go, replaceTo } from "../lib/nav";
import { colors, spacing } from "../tokens";
import { anunciar } from "../lib/a11y";
import useApi from "../hooks/useApi";
import {
  getRecetaDetalle,
  getPlanSemanaDe,
  agregarFavorito,
  quitarFavorito,
  actualizarPlan,
  enviarFaltantesALista,
  confirmarAltaManual,
  getPlanesEntre,
  planificarPlato,
} from "../lib/api";
import { hoyIso, lunesDeIso } from "../lib/fechas";
import {
  norm,
  resumenIngredientes,
  escalarIngredientes,
  precioPorPorcion,
  ahorroPorPorcion,
  soles,
  dificultadTexto,
} from "../lib/domain";

const NOMBRE = "Detalle de receta";

export default function REC_02({ receta, fecha, comida, planId }) {
  const { data, loading, error, recargar } = useApi(async () => {
    const lunesActual = lunesDeIso(hoyIso());
    const [detalle, semana] = await Promise.all([getRecetaDetalle(receta), getPlanSemanaDe(lunesActual)]);
    return { ...detalle, planActual: semana.plan || [] };
  });
  const [favLocal, setFavLocal] = useState(null);
  const [errorFavorito, setErrorFavorito] = useState("");
  const [guardandoPlan, setGuardandoPlan] = useState(false);
  const [errorPlan, setErrorPlan] = useState("");
  const [planificadoLocal, setPlanificadoLocal] = useState(false);
  const [seleccionados, setSeleccionados] = useState(() => new Set());
  const [agregando, setAgregando] = useState(false);
  const [avisoDespensa, setAvisoDespensa] = useState("");
  const [tonoAvisoDespensa, setTonoAvisoDespensa] = useState("RED");
  const agregandoRef = useRef(false);

  if (loading && !data) {
    return (
      <Screen id="REC-02" name={NOMBRE}>
        <K.Loading text="Cargando receta…" />
      </Screen>
    );
  }
  if (error && !data) {
    return (
      <Screen id="REC-02" name={NOMBRE}>
        <K.ErrorState text={error.message || String(error)} onRetry={recargar} />
      </Screen>
    );
  }

  const r = data.receta;
  const fechaHoy = hoyIso();
  const fechaContexto = fecha || fechaHoy;
  const planDeLaReceta = data.planActual.find(
    (plan) =>
      String(plan.recetaId) === String(r.id) &&
      String(plan.fecha || "").slice(0, 10) === fechaContexto
  );
  const planDeHoy = data.planActual.find(
    (plan) =>
      String(plan.recetaId) === String(r.id) &&
      String(plan.fecha || "").slice(0, 10) === fechaHoy &&
      !plan.completado
  );
  const puedeCocinar = !!planDeHoy;
  const estaPlanificado = planificadoLocal || !!planId || !!planDeLaReceta;
  const favorito = favLocal == null ? !!r.esFavorito : favLocal;
  const porcionesIngredientes = Number(planDeLaReceta && planDeLaReceta.porciones) || r.porciones;
  const resumen = resumenIngredientes(r, data.pantry, porcionesIngredientes);
  const faltantesLista = (data.disponibilidad && data.disponibilidad.faltantes) || [];
  const ahorro = ahorroPorPorcion(r);
  const pasos = Array.isArray(r.pasos) ? r.pasos : [];

  const tieneDetalleIngredientes = r.ingredientes_detalle && r.ingredientes_detalle.length;
  const ingredientes =
    tieneDetalleIngredientes
      ? r.ingredientes_detalle.map((i, indice) => ({
          key: String(i.id ?? `${i.nombre}-${i.orden ?? ""}`),
          indice,
          id: i.id,
          nombre: i.nombre,
          clave: i.nombre,
          cantidad: i.cantidad,
          unidad_medida: i.unidad_medida || i.unidad || "und",
          label: [i.cantidad, i.unidad_medida, i.nombre].filter((x) => x != null && x !== "").join(" "),
          opcional: !!i.opcional,
        }))
      : (r.ingredientes || []).map((s, indice) => ({
          key: `${s}-${indice}`,
          indice,
          nombre: s.replace(/^[0-9.,]+\s*\S*\s*(de\s+)?/i, ""),
          clave: s,
          cantidad: 1,
          unidad_medida: "und",
          label: s,
          opcional: false,
        }));
  const faltantesSet = new Set(resumen.faltantes.map(norm));
  const ingredientesDisponibles = ingredientes.filter((ing) => !ing.opcional && !faltantesSet.has(norm(ing.clave)));
  const ingredientesPorConseguir = ingredientes.filter((ing) => !ing.opcional && faltantesSet.has(norm(ing.clave)));
  const ingredientesOpcionales = ingredientes.filter((ing) => ing.opcional);
  const ingredientesSeleccionados = ingredientesPorConseguir.filter((ing) => seleccionados.has(ing.key));
  const toggleSeleccionIngrediente = (key) => {
    if (agregandoRef.current) return;
    setSeleccionados((actuales) => {
      const siguientes = new Set(actuales);
      if (siguientes.has(key)) siguientes.delete(key);
      else siguientes.add(key);
      return siguientes;
    });
    setAvisoDespensa("");
  };

  const alternarFavorito = async () => {
    const nuevo = !favorito;
    setErrorFavorito("");
    setFavLocal(nuevo);
    try {
      if (nuevo) await agregarFavorito(r.id);
      else await quitarFavorito(r.id);
    } catch (_e) {
      setFavLocal(!nuevo);
      const mensaje = "No pudimos actualizar tus favoritos. Inténtalo de nuevo.";
      setErrorFavorito(mensaje);
      anunciar(mensaje);
    }
  };

  const planificarYAgregarFaltantes = async () => {
    if (guardandoPlan) return;
    const fechaPlan = fecha || hoyIso();
    const comidaPlan = comida || "almuerzo";
    let planGuardado = false;
    setGuardandoPlan(true);
    setErrorPlan("");

    try {
      let idPlan = planId;
      if (!idPlan) {
        const planesDelDia = await getPlanesEntre(fechaPlan, fechaPlan);
        const planExistente = (planesDelDia || []).find((plan) => plan.comida === comidaPlan);
        idPlan = planExistente && planExistente.id;
      }

      if (idPlan) {
        await actualizarPlan(idPlan, {
          recetaId: r.id,
          fecha: fechaPlan,
          comida: comidaPlan,
          porciones: r.porciones,
        });
      } else {
        await planificarPlato({
          recetaId: r.id,
          fecha: fechaPlan,
          comida: comidaPlan,
          porciones: r.porciones,
        });
      }

      planGuardado = true;
      await enviarFaltantesALista(faltantesLista);
      setPlanificadoLocal(true);
      recargar();

      const mensaje = faltantesLista.length
        ? "Plato planificado. Se agregaron los faltantes a tu lista de compras."
        : "Plato planificado. No tienes faltantes por agregar a tu lista de compras.";
      anunciar(mensaje);
      Alert.alert("Planificación lista", mensaje);
      replaceTo("PLA-09", { fecha: fechaPlan, comida: comidaPlan });
    } catch (e) {
      const mensaje = planGuardado
        ? "El plato se planificó, pero no se pudieron agregar los faltantes a tu lista de compras. Inténtalo nuevamente."
        : (e && e.message) || "No se pudo planificar el plato y actualizar tu lista de compras.";
      setErrorPlan(mensaje);
      anunciar(mensaje);
    } finally {
      setGuardandoPlan(false);
    }
  };

  const agregarSeleccionadosADespensa = async () => {
    if (agregandoRef.current || ingredientesSeleccionados.length === 0) return;
    agregandoRef.current = true;
    setAgregando(true);
    setAvisoDespensa("");
    const cantidadesEscaladas = new Map(
      escalarIngredientes(r, porcionesIngredientes).map((ing) => [ing.id, ing])
    );
    const lote = ingredientesSeleccionados.map((ing) => ({
      nombre: ing.nombre,
      cantidad: cantidadesEscaladas.get(`D${ing.indice}`)?.qty
        ?? (ing.cantidad == null || ing.cantidad === "" ? "1" : ing.cantidad),
      unidad_medida: cantidadesEscaladas.get(`D${ing.indice}`)?.unit || ing.unidad_medida || "und",
    }));

    try {
      await confirmarAltaManual(lote);
      setSeleccionados(new Set());
      setTonoAvisoDespensa("GREEN");
      setAvisoDespensa("Insumos agregados a tu despensa");
      anunciar("Insumos agregados a tu despensa");
      recargar({ silencioso: true });
    } catch (e) {
      const mensaje = (e && e.message) || "No se pudieron agregar los insumos a tu despensa. Inténtalo de nuevo.";
      setTonoAvisoDespensa("RED");
      setAvisoDespensa(mensaje);
      anunciar(mensaje);
    } finally {
      agregandoRef.current = false;
      setAgregando(false);
    }
  };

  return (
    <Screen id="REC-02" name={NOMBRE} statusError={error} onRetry={recargar}>
      <View style={styles.heroWrap}>
        <K.Hero
          imagen={r.imagen}
          title={r.nombre}
          price={soles(precioPorPorcion(r))}
          time={`${r.minutos} min`}
        />
        <K.Heart activo={favorito} onPress={alternarFavorito} style={styles.heart} />
      </View>

      {errorFavorito ? <K.TextLine text={errorFavorito} /> : null}
      <K.SectionTitle title="Datos" />
      <View style={styles.rows}>
        <K.Row label="Porciones" value={String(r.porciones)} icon="👥" />
        <K.Row label="Tiempo total" value={`${r.minutos} min`} icon="⏱" />
        <K.Row label="Dificultad" value={dificultadTexto(r.dificultad)} icon="★" />
      </View>

      <K.Card
        title="Cálculo Hogar & Ahorro"
        sub={`En casa ${soles(ahorro.enCasa)} por porción · delivery ${soles(ahorro.delivery)}`}
        right={`−${ahorro.pct}%`}
      />

      <K.SectionTitle title="Ingredientes" />
      {resumen.total > 0 ? (
        <K.TextLine
          text={resumen.porConseguir === 0
            ? "Todos los ingredientes están en tu despensa."
            : `${resumen.disponibles} de ${resumen.total} ingredientes disponibles · ${resumen.porConseguir} por conseguir`}
          bold
        />
      ) : (
        <K.TextLine text="Esta receta no tiene ingredientes requeridos registrados." />
      )}
      {ingredientesDisponibles.length > 0 ? (
        <>
          <K.SectionTitle title="Disponibles en tu despensa" />
          <View style={styles.rows}>
            {ingredientesDisponibles.map((ing) => (
              <K.Row
                key={ing.key}
                label={ing.label}
                value="En tu despensa"
                valueColor={colors.green}
                icon="checkmark"
              />
            ))}
          </View>
        </>
      ) : null}
      {ingredientesPorConseguir.length > 0 ? (
        <>
          <K.SectionTitle title="Por conseguir" />
          <View style={styles.rows}>
            {ingredientesPorConseguir.map((ing) => (
              <IngredientCheckboxRow
                key={ing.key}
                label={ing.nombre}
                value={[ing.cantidad, ing.unidad_medida].filter((x) => x != null && x !== "").join(" ") || "1 und"}
                selected={seleccionados.has(ing.key)}
                disabled={agregando}
                onToggle={() => toggleSeleccionIngrediente(ing.key)}
              />
            ))}
          </View>
          {ingredientesSeleccionados.length > 0 ? (
            <Button
              label={`Agregar (${ingredientesSeleccionados.length}) a mi despensa`}
              onPress={agregarSeleccionadosADespensa}
              loading={agregando}
              disabled={agregando}
              full
            />
          ) : null}
          {avisoDespensa ? <K.Banner title={avisoDespensa} tone={tonoAvisoDespensa} /> : null}
        </>
      ) : null}
      {ingredientesOpcionales.length > 0 ? (
        <>
          <K.SectionTitle title="Opcionales" />
          <View style={styles.rows}>
            {ingredientesOpcionales.map((ing) => (
              <K.Row key={ing.key} label={ing.label} value="Opcional" valueColor={colors.muted} icon="☆" />
            ))}
          </View>
        </>
      ) : null}

      <K.SectionTitle title="Preparación" />
      {pasos.length > 0 ? (
        pasos.map((paso, indice) => <K.TextLine key={`${indice}-${paso}`} text={`${indice + 1}. ${paso}`} />)
      ) : (
        <K.TextLine text="Esta receta no tiene pasos de preparación disponibles." />
      )}

      <K.Card
        title="Balance nutricional"
        sub={`${r.calorias > 0 ? `${r.calorias} kcal por porción` : "Información nutricional no disponible"} · rinde ${r.porciones} porciones · ${resumen.porConseguir === 0 ? "todo disponible" : `faltan ${resumen.porConseguir} ingredientes`}`}
      />

      {errorPlan ? <K.Banner title={errorPlan} tone="RED" /> : null}
      {puedeCocinar ? (
        <Button
          label="Cocinar ahora"
          variant="outline"
          full
          onPress={() => go("PRE-01", { receta: r.id })}
          accessibilityHint="Abre el descuento de los insumos disponibles en tu despensa"
        />
      ) : (
        <Button
          label={estaPlanificado ? "Ya está en tu plan" : "Planificar este plato"}
          full
          disabled={estaPlanificado || guardandoPlan}
          loading={guardandoPlan}
          onPress={planificarYAgregarFaltantes}
          accessibilityHint={estaPlanificado ? "Esta receta no está planificada para cocinar hoy" : "Planifica la receta y agrega sus faltantes a tu lista de compras"}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  rows: { gap: spacing.none },
  heroWrap: { position: "relative" },
  heart: { position: "absolute", top: spacing.compact, right: spacing.compact },
});
