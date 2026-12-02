import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { colors, spacing, typography } from "../tokens";

export function AuthContainer({ children }) {
  const { height } = useWindowDimensions();
  const minHeight = Math.max(0, height - spacing.md - spacing.lg);
  return <View style={[styles.container, { minHeight }]}>{children}</View>;
}

export default function AuthHeader({ title, subtitle }) {
  return (
    <View style={styles.header}>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    paddingTop: spacing.lg,
    justifyContent: "center",
  },
  header: { gap: spacing.sm, marginBottom: spacing.authSection },
  title: {
    color: colors.text,
    fontSize: typography.sizes.pageTitle,
    fontWeight: typography.weights.bold,
    lineHeight: typography.lineHeights.pageTitle,
  },
  subtitle: {
    color: colors.sub,
    fontSize: typography.sizes.subtitle,
    lineHeight: typography.lineHeights.subtitle,
  },
});
