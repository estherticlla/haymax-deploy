import { Pressable, StyleSheet, View } from "react-native";
import Screen from "../components/Screen";
import Button from "../components/Button";
import * as K from "../components/kit";
import { go } from "../lib/nav";
import { interaction, layout, spacing } from "../tokens";
import { focoVisible } from "../lib/a11y";

export default function ACC_01() {
  return (
    <Screen id="ACC-01" name="Bienvenida">
      <Pressable style={(state) => [styles.center, state.pressed && styles.pressed, focoVisible(state)]} onPress={() => go("ACC-02")} accessibilityRole="button" accessibilityLabel="Haymax. Cocina con lo que ya tienes. Iniciar sesión" accessibilityState={{ disabled: false }} accessible>
        <K.Logo tagline="Cocina con lo que ya tienes" />
      </Pressable>
      <View style={styles.actions}>
        <Button label="Iniciar sesión" full onPress={() => go("ACC-02")} />
        <Button label="Crear cuenta" variant="outline" full onPress={() => go("ACC-03")} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", marginTop: layout.welcomeTopSpacing, marginBottom: spacing.lg },
  actions: { gap: spacing.compact },
  pressed: { opacity: interaction.pressedOpacity },
});
