import { useState } from "react";
import { Text, Pressable, StyleSheet, View } from "react-native";
import Screen from "../components/Screen";
import Button from "../components/Button";
import Icon from "../components/Icon";
import * as K from "../components/kit";
import { go, replaceTo } from "../lib/nav";
import { colors, iconSizes, interaction, layout, radius, spacing, typography } from "../tokens";
import useApi from "../hooks/useApi";
import { getSesion, cerrarSesion } from "../lib/api";
import { anunciar, focoVisible } from "../lib/a11y";
import { leerPreferencias, guardarPreferencias } from "../lib/preferencias";

const NOMBRE = "Ajustes";

export default function AJU_01() {
  const { data, loading, error, recargar } = useApi(async () => {
    const [sesion, prefs] = await Promise.all([getSesion(), leerPreferencias()]);
    return { sesion, prefs };
  });
  const [cerrando, setCerrando] = useState(false);
  const [guardandoNotif, setGuardandoNotif] = useState(false);
  const [guardandoAnticipacion, setGuardandoAnticipacion] = useState(false);
  const [errorNotif, setErrorNotif] = useState("");
  const [errorAnticipacion, setErrorAnticipacion] = useState("");

  const sesion = data && data.sesion;
  const prefs =
    (data && data.prefs) ||
    { notificaciones: true, diasAvisoVencimiento: 2, exclusiones: [], tiposExcluidos: [] };

  const usuario = (sesion && (sesion.nombre || sesion.usuario)) || "Mi cuenta";
  const notif = !!prefs.notificaciones;
  const diasAviso = Number(prefs.diasAvisoVencimiento) === 1 ? 1 : 2;
  const exclusionesActivas =
    (prefs.exclusiones || []).length + (prefs.tiposExcluidos || []).length;

  const cerrar = async () => {
    if (cerrando) return;
    setCerrando(true);
    try {
      await cerrarSesion();
    } finally {
      setCerrando(false);
      replaceTo("ACC-02");
    }
  };

  const alternarNotif = async () => {
    if (guardandoNotif) return;
    setGuardandoNotif(true);
    setErrorNotif("");
    try {
      const nuevas = await guardarPreferencias({ notificaciones: !notif });
      anunciar(nuevas.notificaciones ? "Notificaciones activadas" : "Notificaciones desactivadas");
      recargar({ silencioso: true });
    } catch (e) {
      setErrorNotif((e && e.message) || "No se pudo actualizar la preferencia.");
    } finally {
      setGuardandoNotif(false);
    }
  };

  const cambiarAnticipacion = async (opcion) => {
    const dias = opcion === "1 día" ? 1 : 2;
    if (guardandoAnticipacion || dias === diasAviso) return;
    setGuardandoAnticipacion(true);
    setErrorAnticipacion("");
    try {
      const nuevas = await guardarPreferencias({ diasAvisoVencimiento: dias });
      anunciar(`Avisos configurados con ${nuevas.diasAvisoVencimiento} ${nuevas.diasAvisoVencimiento === 1 ? "día" : "días"} de anticipación`);
      recargar({ silencioso: true });
    } catch (e) {
      setErrorAnticipacion((e && e.message) || "No se pudo guardar la anticipación.");
    } finally {
      setGuardandoAnticipacion(false);
    }
  };

  if (error && !data) {
    return (
      <Screen id="AJU-01" name={NOMBRE}>
        <K.ErrorState text={error.message || String(error)} onRetry={recargar} />
      </Screen>
    );
  }

  return (
    <Screen id="AJU-01" name={NOMBRE} statusError={error} onRetry={recargar}>
      <K.Header
        iniciales="A"
        title="Ajustes"
        sub="Personaliza tu experiencia"
        subIcon="settings-outline"
        alertas={0}
        showTop={false}
      />
      <Text style={styles.section} accessibilityRole="header">Mi cuenta</Text>
      <SettingRow
        icon="person-outline"
        label={loading ? "Cargando perfil…" : usuario}
        value="Ver perfil"
        onPress={() => go("ACC-04")}
        hint="Abre tu perfil para editar tus datos personales, foto y región"
      />

      <Text style={styles.section} accessibilityRole="header">Notificaciones</Text>
      <SettingRow
        icon="notifications-outline"
        label="Recordatorios de vencimiento"
        value={notif ? "Activadas" : "Desactivadas"}
        valueColor={notif ? colors.green : colors.muted}
        onPress={alternarNotif}
        disabled={guardandoNotif}
        toggle
        toggleOn={notif}
        hint="Activa o desactiva los recordatorios de vencimiento"
      />
      {errorNotif ? <K.Note text={errorNotif} alerta /> : null}

      <K.SectionTitle title="Avisar con 1 o 2 días de anticipación" />
      <K.SegmentedControl
        items={["1 día", "2 días"]}
        active={diasAviso === 1 ? "1 día" : "2 días"}
        onPressItem={cambiarAnticipacion}
        disabled={guardandoAnticipacion}
        accessibilityRole="radio"
        groupRole="radiogroup"
        groupLabel="Avisar con 1 o 2 días de anticipación"
        hintItem="Elige cuándo avisarte antes del vencimiento"
      />
      {errorAnticipacion ? <K.Note text={errorAnticipacion} alerta /> : null}

      <Text style={styles.section} accessibilityRole="header">Preferencias</Text>
      <SettingRow
        icon="ban-outline"
        label="Exclusiones alimentarias"
        value={exclusionesActivas > 0 ? `${exclusionesActivas} activa${exclusionesActivas === 1 ? "" : "s"}` : "Ninguna"}
        valueColor={exclusionesActivas > 0 ? colors.amber : colors.muted}
        onPress={() => go("AJU-02")}
        hint="Configura ingredientes y tipos de plato que no quieres"
      />

      <Text style={styles.section} accessibilityRole="header">Hogar</Text>
      <SettingRow
        icon="people-outline"
        label="Integrantes del hogar"
        value="2"
        onPress={() => go("AJU-03")}
        hint="Ver integrantes y compartir la despensa"
      />

      <Text style={styles.section} accessibilityRole="header">Suscripción</Text>
      <SettingRow
        icon="star-outline"
        label="Plan actual"
        value="Gratis"
        onPress={() => go("AJU-04")}
        hint="Ver detalles del plan y opciones premium"
      />

      <Button
        label={cerrando ? "Cerrando sesión…" : "Cerrar sesión"}
        variant="outline"
        full
        onPress={cerrar}
        disabled={cerrando}
      />
    </Screen>
  );
}

function SettingRow({ icon, label, value, valueColor, onPress, disabled, hint, toggle, toggleOn }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={toggle ? "switch" : "button"}
      accessibilityLabel={`${label}${value ? `, ${value}` : ""}`}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!disabled, checked: toggle ? !!toggleOn : undefined }}
      style={(state) => [styles.row, state.pressed && styles.pressed, disabled && styles.rowDisabled, focoVisible(state)]}
    >
      <View style={styles.iconBox}>
        <Icon name={icon} size={iconSizes.md} color={colors.primary} />
      </View>
      <View style={styles.rowMain}>
        <Text style={styles.rowLabel}>{label}</Text>
        {value ? <Text style={[styles.rowValue, valueColor ? { color: valueColor } : null]}>{value}</Text> : null}
      </View>
      {toggle ? (
        <View style={[styles.pillToggle, toggleOn && styles.pillToggleOn]}>
          <View style={[styles.pillDot, toggleOn && styles.pillDotOn]} />
        </View>
      ) : (
        <Icon name="chevron-forward" size={iconSizes.md} color={colors.muted} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    fontSize: typography.sizes.section,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.compact,
    paddingHorizontal: spacing.xs,
    minHeight: layout.rowComfortMinHeight,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowDisabled: { opacity: interaction.disabledOpacity },
  pressed: { opacity: interaction.pressedOpacity },
  iconBox: {
    width: layout.iconContainerMd,
    height: layout.iconContainerMd,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  rowMain: { flex: 1, gap: spacing.xxs },
  rowLabel: { fontSize: typography.sizes.label, fontWeight: typography.weights.medium, color: colors.text },
  rowValue: { fontSize: typography.sizes.small, color: colors.sub },
  pillToggle: { width: layout.toggleTrackWidth, height: layout.toggleTrackHeight, borderRadius: radius.pill, backgroundColor: colors.track, padding: layout.toggleInset },
  pillToggleOn: { backgroundColor: colors.primary },
  pillDot: { width: layout.toggleThumb, height: layout.toggleThumb, borderRadius: radius.pill, backgroundColor: colors.white },
  pillDotOn: { alignSelf: "flex-end" },
});
