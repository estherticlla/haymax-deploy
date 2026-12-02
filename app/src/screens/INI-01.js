import { StyleSheet, Text, View } from "react-native";
import Screen from "../components/Screen";
import * as K from "../components/kit";
import Button from "../components/Button";
import Icon from "../components/Icon";
import { go } from "../lib/nav";
import useApi from "../hooks/useApi";
import { getInicio } from "../lib/api";
import { resumenIngredientes } from "../lib/domain";
import { colors, radius, shadows, spacing, typography } from "../tokens";

const NOMBRE = "Inicio: plato planeado hoy";

export default function INI_01() {
  const { data, loading, error, recargar } = useApi(getInicio);

  if (loading && !data) {
    return (
      <Screen id="INI-01" name={NOMBRE}>
        <K.Loading text="Cargando tu inicio…" />
      </Screen>
    );
  }
  if (error && !data) {
    return (
      <Screen id="INI-01" name={NOMBRE}>
        <K.ErrorState text={error.message || String(error)} onRetry={recargar} />
      </Screen>
    );
  }

  const { hoy, primerNombre, inicial, plan, recetaHoy, sugerida, fechaObjetivo, esManana, stats, pantry, balance, atencion } = data;
  const comida = (plan && plan.comida) || "almuerzo";
  const hayPlan = !!plan;
  const planParaHoy = hayPlan && !esManana;
  const preparado = !!(plan && plan.completado);
  const platoTarjeta = hayPlan ? recetaHoy : sugerida || recetaHoy;

  return (
    <Screen id="INI-01" name={NOMBRE} statusError={error} onRetry={recargar}>
      <K.Header iniciales={inicial} title={`Hola, ${primerNombre}`} sub={hoy.fecha} alertas={atencion} />

      {platoTarjeta ? (
        <TarjetaPlatoHoy
          receta={platoTarjeta}
          pantry={pantry}
          comida={comida}
          porciones={(plan && plan.porciones) || platoTarjeta.porciones}
          hayPlan={hayPlan}
          esManana={!!esManana}
          preparado={preparado}
          onVerDetalle={() => go("REC-02", { receta: platoTarjeta.id, fecha: fechaObjetivo, comida, planId: plan && plan.id })}
          onPlanificar={() => go("PLA-01", {
            receta: platoTarjeta.id,
            fecha: fechaObjetivo,
            comida,
            ...(hayPlan ? { plan: plan.id, porciones: plan.porciones } : {}),
          })}
          onVerIngredientes={() => go("REC-02", { receta: platoTarjeta.id, fecha: fechaObjetivo, comida, planId: plan && plan.id })}
        />
      ) : (
        <K.EmptyState title="Aún no hay recetas disponibles" sub="Vuelve a intentar en unos momentos." />
      )}
      <K.QuickAction
        icon="restaurant-outline"
        label="Planificar un plato nuevo"
        sub="Elige una receta diferente para tu plan"
        variant="primary"
        onPress={() => go("PLA-09", { fecha: fechaObjetivo, comida })}
      />

      <K.SectionTitle title="Acciones rápidas" />
      {preparado && planParaHoy ? (
        <K.QuickAction
          icon="checkmark-done-outline"
          label="Plato de hoy preparado"
          sub="Revisa o corrige lo que se descontó"
          onPress={() => go("PRE-01", { receta: recetaHoy.id })}
        />
      ) : (
        <K.QuickAction
          icon="checkmark-done-outline"
          label="Ya lo preparé"
          sub={planParaHoy ? "Descontar insumos de mi despensa" : "Elige el plato que cocinaste"}
          onPress={() => (planParaHoy ? go("PRE-01", { receta: recetaHoy.id }) : go("REC-01"))}
        />
      )}
      <K.QuickAction
        icon="calendar-outline"
        label="Ver mi plan de la semana"
        onPress={() => go("PLA-09")}
      />

      <K.SectionTitle title="Tu despensa" action="Ver todo" onPress={() => go("DES-01")} />
      <K.Chips
        items={[
          { label: `${stats.disponibles} disponibles`, tone: "green" },
          { label: `${stats.porVencer} por vencer`, tone: "amber" },
          { label: `${stats.vencidos} vencidos`, tone: "red" },
        ]}
      />

      <K.SectionTitle title="Tu impacto" />
      <K.Stat
        value="S/ 42"
        eyebrow="Ahorro vs delivery"
        label="Ahorro acumulado"
        delta="+ S/ 12"
      />
      <K.BalanceCard
        label="BALANCE DE LA SEMANA"
        pct={`${balance.pct}%`}
        text={balance.texto}
        link="Ver resumen nutricional →"
        onPress={() => go("SAL-01")}
      />
    </Screen>
  );
}

function TarjetaPlatoHoy({ receta, pantry, comida, porciones, hayPlan, esManana, preparado, onVerDetalle, onPlanificar, onVerIngredientes }) {
  const resumen = resumenIngredientes(receta, pantry, porciones);
  const todosDisponibles = resumen.total > 0 && resumen.disponibles === resumen.total;
  const etiquetaEstado = hayPlan
    ? esManana ? "Plato planeado mañana" : "Plato planeado hoy"
    : esManana ? "Recomendado para mañana" : "Recomendado para hoy";
  const textoDisponibilidad = todosDisponibles
    ? "Todos disponibles"
    : `${resumen.porConseguir} por conseguir`;
  const detalleComida = `${esManana ? "Mañana · " : ""}${comida} · ${porciones || 1} porciones${preparado ? " · preparado" : ""}`;

  return (
    <View style={styles.platoCard}>
      <View style={styles.platoHero}>
        <K.Hero
          imagen={receta.imagen}
          title={receta.nombre}
          time={receta.minutos ? `${receta.minutos} min` : undefined}
          meta={detalleComida}
          metaIcon="restaurant-outline"
        />
        <View style={styles.tipoBadge} accessible accessibilityLabel={etiquetaEstado}>
          <Icon name={hayPlan ? "calendar" : "sparkles"} size={typography.sizes.caption} color={colors.primaryDark} />
          <Text style={styles.tipoBadgeText}>{etiquetaEstado}</Text>
        </View>
        {resumen.total > 0 ? (
          <View
            style={[styles.disponibilidadBadge, todosDisponibles ? styles.disponibilidadOk : styles.disponibilidadPendiente]}
            accessible
            accessibilityLabel={textoDisponibilidad}
          >
            <Icon name={todosDisponibles ? "checkmark-circle" : "basket-outline"} size={typography.sizes.caption} color={todosDisponibles ? colors.green : colors.amber} />
            <Text style={[styles.disponibilidadText, { color: todosDisponibles ? colors.green : colors.amber }]}>{textoDisponibilidad}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.platoContenido}>
        <Button
          label="Ver receta"
          variant="outline"
          full
          onPress={onVerDetalle}
          accessibilityLabel={`Ver receta ${receta.nombre}`}
          accessibilityHint="Abre el detalle de la receta"
        />
        <Button
          label={hayPlan ? "Cambiar planificación" : "Planificar"}
          variant="outline"
          full
          onPress={onPlanificar}
          accessibilityLabel={`${hayPlan ? "Cambiar planificación de" : "Planificar"} ${receta.nombre}`}
          accessibilityHint={hayPlan ? "Abre la planificación actual para editarla" : "Abre el flujo para programar este plato"}
        />
        {resumen.total > 0 ? (
          <View style={styles.resumenIngredientes}>
            <K.TextLine
              text={todosDisponibles
                ? "Todos los ingredientes están en tu despensa."
                : `${resumen.disponibles} de ${resumen.total} ingredientes disponibles`}
              bold
            />
            {resumen.porConseguir > 0 ? (
              <K.TextLine text={`${resumen.porConseguir} ${resumen.porConseguir === 1 ? "ingrediente" : "ingredientes"} por conseguir`} />
            ) : null}
            <K.LinkText label="Ver ingredientes" align="LEFT" onPress={onVerIngredientes} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  platoCard: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: "hidden", ...shadows.card },
  platoHero: { position: "relative" },
  tipoBadge: {
    position: "absolute",
    top: spacing.md,
    left: spacing.md,
    minHeight: typography.sizes.title,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  tipoBadgeText: { fontSize: typography.sizes.caption, fontWeight: typography.weights.semibold, color: colors.primaryDark },
  disponibilidadBadge: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    minHeight: typography.sizes.title,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  disponibilidadOk: { backgroundColor: colors.greenBg },
  disponibilidadPendiente: { backgroundColor: colors.amberBg },
  disponibilidadText: { fontSize: typography.sizes.caption, fontWeight: typography.weights.semibold },
  platoContenido: { padding: spacing.md, gap: spacing.sm },
  resumenIngredientes: { gap: spacing.xs, paddingTop: spacing.xs },
});
