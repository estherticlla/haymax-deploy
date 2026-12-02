import { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import Screen from "../components/Screen";
import * as K from "../components/kit";
import { colors, interaction, layout, radius, spacing, typography, shadows } from "../tokens";
import useApi from "../hooks/useApi";
import { getMotor } from "../lib/api";
import { soles } from "../lib/domain";
import { fechaLarga } from "../lib/fechas";
import { resolverImagen } from "../lib/imagenes";
import { leerPreferencias, filtrarRecetasPorPreferencias } from "../lib/preferencias";
import { focoVisible } from "../lib/a11y";

const NOMBRE = "Planificar: elegir platillo";
const COMIDAS = [
  { label: "Desayuno", value: "desayuno" },
  { label: "Almuerzo", value: "almuerzo" },
  { label: "Cena", value: "cena" },
];

// Estado visual según la cobertura de ingredientes que reporta el motor:
// 100% -> normal · parcial -> imagen en blanco y negro · 0% -> filtro rojizo.
// Los filtros se apilan como capas sobre la foto (mezcla por saturación).
function estadoDe(d) {
  if (d.cobertura >= 100) {
    return { capas: [], pill: "Tienes todos los ingredientes", tone: "green", pct: "100% disponible lista" };
  }
  if (d.cobertura > 0) {
    return { capas: [styles.filtroGris], pill: "Faltan algunos ingredientes", tone: "amber", pct: `${d.cobertura}% insumos listos` };
  }
  return {
    capas: [styles.filtroGris, styles.filtroRojo],
    pill: "No tiene los ingredientes",
    tone: "red",
    pct: "0% insumos listos",
  };
}

export default function PLA_06({ fecha, comida: comidaInicial, planId, yaPlanificado }) {
  const comidaFija = comidaInicial != null && comidaInicial !== "";
  const [comida, setComida] = useState(comidaInicial || "almuerzo");
  const comidaSolicitada = useRef(comida);
  const { data, loading, error, recargar } = useApi(async () => {
    const [motor, preferencias] = await Promise.all([getMotor(comida), leerPreferencias()]);
    return {
      ...motor,
      comidaSolicitada: comida,
      recetas: filtrarRecetasPorPreferencias(motor.recetas || [], preferencias),
    };
  });

  useEffect(() => {
    if (comidaSolicitada.current === comida) return;
    comidaSolicitada.current = comida;
    recargar();
  }, [comida, recargar]);

  if (loading && !data) {
    return (
      <Screen id="PLA-06" name={NOMBRE}>
        <K.Loading text="Buscando platillos…" />
      </Screen>
    );
  }
  if (error && !data) {
    return (
      <Screen id="PLA-06" name={NOMBRE}>
        <K.ErrorState text={error.message || String(error)} onRetry={recargar} />
      </Screen>
    );
  }

  const datosComidaActual = data.comidaSolicitada === comida;
  const recetas = datosComidaActual ? data.recetas || [] : [];
  const fechaTxt = fechaLarga(fecha);
  const comidaBonita = (COMIDAS.find((item) => item.value === comida) || COMIDAS[1]).label;

  return (
    <Screen id="PLA-06" name={NOMBRE} statusError={error} onRetry={recargar}>
      <K.SectionTitle title={`Elige tu ${comidaBonita}`} action={planId ? "Cambiando platillo" : undefined} />
      <K.TextLine text={fechaTxt} />
      {!comidaFija ? (
        <>
          <K.SectionTitle title="¿Para qué comida?" />
          <K.SegmentedControl
            items={COMIDAS.map((c) => c.label)}
            active={(COMIDAS.find((c) => c.value === comida) || {}).label}
            onPressItem={(label) => setComida(COMIDAS.find((c) => c.label === label).value)}
            accessibilityRole="radio"
            groupRole="radiogroup"
            groupLabel="Comida para el platillo"
          />
        </>
      ) : null}
      {loading ? (
        <K.Loading text="Buscando platillos…" />
      ) : datosComidaActual ? (
        <>
          <K.TextLine text={`${recetas.length} recetas recomendadas. Todos los platillos son seleccionables; si faltan ingredientes, podrás enviarlos a tu lista de compras.`} />
          {recetas.length === 0 ? (
            <K.EmptyState title="No hay recetas disponibles" sub="Vuelve a intentarlo más tarde." />
          ) : null}
          {recetas.map((r) => {
            const est = estadoDe(r);
            return (
              <TarjetaPlato
                key={r.id}
                plato={r}
                estado={est}
                onPress={() => router.push({
                  pathname: "/planificar/[id]",
                  params: { id: String(r.id), fecha, comida, planId, yaPlanificado },
                })}
              />
            );
          })}
        </>
      ) : null}
    </Screen>
  );
}

function TarjetaPlato({ plato, estado, onPress }) {
  const fuente = resolverImagen(plato.imagen);
  const tono =
    estado.tone === "green"
      ? { bg: colors.greenBg, fg: colors.green }
      : estado.tone === "amber"
        ? { bg: colors.amberBg, fg: colors.amber }
        : { bg: colors.redBg, fg: colors.red };
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${plato.nombre}. Elegir este platillo`} accessibilityState={{ disabled: false }} style={(state) => [styles.tarjeta, state.pressed && { opacity: interaction.pressedOpacity }, focoVisible(state)]}>
      <View style={styles.fotoWrap}>
        {fuente ? (
          <Image source={fuente} style={styles.foto} contentFit="cover" transition={150} cachePolicy="memory-disk" />
        ) : (
          <View style={[styles.foto, styles.fotoPh]}>
            <Text style={styles.fotoPhText}>Platillo</Text>
          </View>
        )}
        {estado.capas.map((capa, k) => (
          <View key={k} style={[StyleSheet.absoluteFill, styles.overlay, capa]} />
        ))}
        <View style={styles.pillPrecio}>
          <Text style={styles.pillPrecioText}>{soles(plato.precio)} total</Text>
        </View>
        <View style={[styles.pillEstado, { backgroundColor: tono.bg }]}>
          <Text style={[styles.pillEstadoText, { color: tono.fg }]}>{estado.pill}</Text>
        </View>
      </View>
      <View style={styles.cuerpo}>
        <Text style={styles.titulo}>{plato.nombre}</Text>
        <View style={styles.meta}>
          <Text style={styles.metaItem}>⏱ {plato.minutos} min</Text>
          <Text style={styles.metaItem}>🍽 {plato.porciones} porc.</Text>
          <Text style={[styles.metaItem, { color: tono.fg }]}>{estado.pct}</Text>
        </View>
        <Text style={styles.cta}>Elegir este platillo →</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: "hidden",
    ...shadows.card,
    marginBottom: spacing.sm,
  },
  fotoWrap: { height: layout.recipeThumbnailHeight, backgroundColor: colors.primaryLight },
  foto: { width: "100%", height: "100%" },
  fotoPh: { alignItems: "center", justifyContent: "center" },
  fotoPhText: { color: colors.primary, fontSize: typography.sizes.small },
  overlay: {},
  // B/N real: la capa gris desatura la foto (mezcla por saturación).
  filtroGris: { backgroundColor: colors.imageMuted, mixBlendMode: "saturation" },
  // Wash rojizo encima de la desaturación (0% de cobertura).
  filtroRojo: { backgroundColor: colors.redOverlay },
  pillPrecio: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: colors.whiteOverlay,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.badge,
    paddingVertical: spacing.xxs,
  },
  pillPrecioText: { fontSize: typography.sizes.small, fontWeight: typography.weights.semibold, color: colors.primary },
  pillEstado: {
    position: "absolute",
    bottom: 8,
    left: 8,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.badge,
    paddingVertical: spacing.xs,
  },
  pillEstadoText: { fontSize: typography.sizes.caption, fontWeight: typography.weights.semibold },
  cuerpo: { padding: spacing.compact, gap: spacing.xs },
  titulo: { fontSize: typography.sizes.subtitle, fontWeight: typography.weights.bold, color: colors.text },
  meta: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  metaItem: { fontSize: typography.sizes.small, color: colors.sub },
  cta: { fontSize: typography.sizes.body, fontWeight: typography.weights.semibold, color: colors.primary },
});
