import { useEffect } from "react";
import { ScrollView, View, StyleSheet } from "react-native";
import AppBar from "./AppBar";
import { ErrorState } from "./kit";
import { canGoBack, go } from "../lib/nav";
import { anunciar } from "../lib/a11y";
import { router } from "expo-router";
import { colors, layout, spacing } from "../tokens";

// Layout de las pantallas implementadas (Fases 1-4): AppBar + contenido.
// La cámara vive en el botón central de la barra inferior (no hay FAB por pantalla).
// Accesibilidad: al abrir una pantalla se anuncia su nombre (2.4.2 / 4.1.3) y los
// formularios mantienen los toques sobre botones mientras el teclado está abierto.
export default function Screen({
  id,
  name,
  children,
  right,
  statusError,
  onRetry,
  contentBottomPadding = layout.screenBottomPadding,
}) {
  useEffect(() => {
    anunciar(name);
  }, [name]);

  return (
    <View style={styles.root}>
      <AppBar
        title={name}
        crumb={id}
        right={right}
        onBack={id === "ACC-04"
          ? () => go("AJU-01")
          : !["ACC-01", "ACC-02", "ACC-03", "INI-01", "DES-01", "PLA-09", "AJU-01"].includes(id) && canGoBack()
            ? () => router.back()
            : undefined}
      />
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: contentBottomPadding }]} keyboardShouldPersistTaps="handled">
        {statusError ? (
          <ErrorState
            text={statusError.message || String(statusError)}
            onRetry={onRetry}
          />
        ) : null}
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: spacing.md, paddingBottom: layout.screenBottomPadding, gap: spacing.sm },
});
