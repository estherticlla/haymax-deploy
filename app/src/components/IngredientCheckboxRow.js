import { View, Text, Pressable, StyleSheet } from "react-native";
import Icon from "./Icon";
import { focoVisible } from "../lib/a11y";
import { borders, colors, iconSizes, interaction, layout, radius, spacing, typography } from "../tokens";

export default function IngredientCheckboxRow({ label, value, onToggle, disabled = false, selected = false }) {
  return (
    <Pressable
      onPress={onToggle}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected, disabled }}
      accessibilityLabel={`${label}, ${value}`}
      accessibilityHint={selected ? "Seleccionado para agregar a tu despensa" : "Toca para seleccionar"}
      style={(state) => [
        styles.itemRow,
        selected && styles.itemRowSelected,
        state.pressed && styles.pressed,
        focoVisible(state),
      ]}
    >
      <View style={[styles.checkbox, selected && styles.checkboxDone]}>
        {selected ? <Icon name="checkmark" size={iconSizes.sm} color={colors.white} /> : null}
      </View>
      <View style={styles.itemMain}>
        <Text style={styles.itemName}>{label}</Text>
        <Text style={styles.itemValue}>{value}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.compact,
    paddingHorizontal: spacing.xs,
    minHeight: layout.rowComfortMinHeight,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  itemRowSelected: {
    backgroundColor: colors.greenBg,
  },
  pressed: { opacity: interaction.pressedOpacity },
  checkbox: {
    width: layout.checkbox,
    height: layout.checkbox,
    borderRadius: radius.sm,
    borderWidth: borders.medium,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxDone: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  itemMain: { flex: 1, gap: spacing.xxs },
  itemName: {
    fontSize: typography.sizes.label,
    color: colors.text,
    fontWeight: typography.weights.medium,
  },
  itemValue: {
    fontSize: typography.sizes.small,
    color: colors.sub,
  },
});
