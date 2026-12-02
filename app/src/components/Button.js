import { Pressable, Text, StyleSheet, ActivityIndicator, View } from "react-native";
import { borders, colors, iconSizes, interaction, layout, radius, spacing, typography } from "../tokens";
import { focoVisible } from "../lib/a11y";
import Icon, { resolveIconName } from "./Icon";

// Variantes: primary | secondary | tertiary | danger; outline y ghost siguen como alias.
// Accesibilidad: rol "button", estado disabled/busy, etiqueta explícita opcional
// (2.5.3 la etiqueta accesible contiene el texto visible) y alto mínimo (no fijo)
// para que el texto pueda crecer con el tamaño de fuente del sistema (1.4.4).
export default function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  full = false,
  compact = false,
  icon,
  iconName,
  iconColor,
  iconPosition = "left",
  accessibilityLabel,
  accessibilityHint,
}) {
  const isDisabled = disabled || loading;
  const estiloVariante = variant === "outline" ? "secondary" : variant === "ghost" ? "tertiary" : variant;
  const colorIcono = iconColor || (estiloVariante === "primary" ? colors.white : estiloVariante === "danger" ? colors.red : colors.primary);
  const iconNameResolved = iconName || resolveIconName(icon);
  const iconoVectorial = iconNameResolved ? <Icon name={iconNameResolved} size={iconSizes.sm} color={colorIcono} /> : null;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={(state) => [
        styles.base,
        compact && styles.compact,
        styles[estiloVariante],
        full && styles.full,
        state.pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        focoVisible(state),
      ]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="small" color={estiloVariante === "primary" ? colors.white : estiloVariante === "danger" ? colors.red : colors.primary} />
        ) : (
          <>
            {icon && !iconoVectorial ? (
              <Text
                style={[styles.icon, styles[estiloVariante + "Text"]]}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                {icon}
              </Text>
            ) : null}
            {iconPosition !== "right" ? iconoVectorial : null}
            <Text style={[styles.label, styles[estiloVariante + "Text"]]}>{label}</Text>
            {iconPosition === "right" ? iconoVectorial : null}
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.buttonMinHeight,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  compact: { paddingHorizontal: spacing.sm },
  content: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm },
  full: { alignSelf: "stretch" },
  pressed: { opacity: interaction.pressedOpacity, transform: [{ scale: 0.99 }] },
  disabled: { opacity: interaction.disabledOpacity },
  label: { fontSize: typography.sizes.button, fontWeight: typography.weights.semibold, textAlign: "center" },
  icon: { fontSize: typography.sizes.button },
  primary: { backgroundColor: colors.primary, borderWidth: borders.thin, borderColor: colors.primaryDark },
  primaryText: { color: colors.white },
  secondary: { backgroundColor: colors.white, borderWidth: borders.thin, borderColor: colors.borderStrong },
  secondaryText: { color: colors.primary },
  tertiary: {},
  tertiaryText: { color: colors.primary },
  danger: { backgroundColor: colors.redBg, borderWidth: borders.thin, borderColor: colors.redBg },
  dangerText: { color: colors.red },
});
