import { useEffect, useState } from "react";
import { Tabs, router, usePathname } from "expo-router";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Icon from "../../components/Icon";
import { borders, colors, iconSizes, interaction, radius, spacing, typography, shadows, layout } from "../../tokens";
import { go, isAuthScreenPath } from "../../lib/nav";
import { leerSesion } from "../../lib/sesion";
import { focoVisible } from "../../lib/a11y";

const ICONS = {
  index: ["home", "home-outline"],
  despensa: ["basket", "basket-outline"],
  planificar: ["calendar", "calendar-outline"],
  ajustes: ["settings", "settings-outline"],
};

const ROOT_SCREENS = {
  index: "INI-01",
  despensa: "DES-01",
  planificar: "PLA-09",
  ajustes: "AJU-01",
};

function tabForScreen(id) {
  if (String(id || "").startsWith("DES-")) return "despensa";
  if (String(id || "").startsWith("PLA-")) return "planificar";
  if (String(id || "").startsWith("AJU-")) return "ajustes";
  return "index";
}

// La ruta dinámica [id] es una pantalla apilada, nunca una pestaña.
function TabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const nodes = [];
  const activeRoute = state.routes[state.index];
  const dynamicId = activeRoute && activeRoute.name === "screen/[id]" ? activeRoute.params?.id : null;
  const screenId = Array.isArray(dynamicId) ? dynamicId[0] : dynamicId;
  const selectedTab = screenId ? tabForScreen(screenId) : activeRoute?.name;
  if (screenId === "ACC-04") return null;

  state.routes.forEach((route) => {
    if (route.name === "screen/[id]") return;
    const focused = selectedTab === route.name;
    const title = descriptors[route.key].options.title || route.name;
    const [onIcon, offIcon] = ICONS[route.name] || ["ellipse", "ellipse-outline"];
    nodes.push(
      <Pressable
        key={route.key}
        style={(s) => [styles.tab, s.pressed && styles.pressed, focoVisible(s)]}
        accessibilityRole="tab"
        accessibilityLabel={title}
        accessibilityState={{ selected: focused }}
        onPress={() => {
          const ev = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (ev.defaultPrevented) return;
          const rootScreen = ROOT_SCREENS[route.name];
          if (rootScreen) go(rootScreen);
        }}
      >
        <Icon
          name={focused ? onIcon : offIcon}
          size={iconSizes.md}
          color={focused ? colors.primary : colors.muted}
        />
        <Text style={[styles.tabLabel, focused && styles.tabLabelOn]}>
          {title}
        </Text>
      </Pressable>
    );
    // El acceso para agregar insumos ocupa el espacio central entre pestañas.
    if (route.name === "despensa") {
      nodes.push(
        <Pressable
          key="cam"
          style={(s) => [styles.camWrap, s.pressed && styles.pressed, focoVisible(s)]}
          onPress={() => go("DES-03")}
          accessibilityRole="button"
          accessibilityLabel="Agregar insumos"
          accessibilityState={{ disabled: false }}
          accessibilityHint="Elige escanear, subir una foto o escribir los insumos"
        >
          <View style={styles.cam}>
            <Icon
              name="add"
              size={iconSizes.md}
              color={colors.white}
            />
          </View>
        </Pressable>
      );
    }
  });

  return <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>{nodes}</View>;
}

export default function TabsLayout() {
  const pathname = usePathname();
  const rutaAutenticacion = isAuthScreenPath(pathname);
  const [sesionRevisada, setSesionRevisada] = useState(false);

  useEffect(() => {
    let activo = true;
    const protegerRuta = async () => {
      const sesion = await leerSesion();
      const conCuenta = !!(sesion && sesion.modo === "cuenta" && sesion.token);
      const esRutaPublica = isAuthScreenPath(pathname);

      if (!conCuenta && !esRutaPublica) {
        router.replace("/screen/ACC-02");
        return;
      }
      if (conCuenta && esRutaPublica) {
        router.replace("/(tabs)");
        return;
      }
      if (activo) setSesionRevisada(true);
    };
    protegerRuta().catch(() => {
      if (!isAuthScreenPath(pathname)) router.replace("/screen/ACC-02");
      else if (activo) setSesionRevisada(true);
    });
    return () => { activo = false; };
  }, [pathname]);

  const mostrarBarra = sesionRevisada && !rutaAutenticacion;
  return (
    <Tabs
      tabBar={(props) => (mostrarBarra ? <TabBar {...props} /> : null)}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: "Inicio" }} />
      <Tabs.Screen name="despensa" options={{ title: "Despensa", headerShown: false }} />
      <Tabs.Screen name="planificar" options={{ title: "Planificar", headerShown: false }} />
      <Tabs.Screen name="ajustes" options={{ title: "Ajustes", headerShown: false }} />
      {/* Pantallas apiladas: nunca se muestran como elementos del menú inferior. */}
      <Tabs.Screen name="screen/[id]" options={{ href: null, title: "" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.xs, paddingVertical: spacing.xs, minHeight: layout.tabMinHeight },
  pressed: { opacity: interaction.pressedOpacity },
  tabLabel: { flexShrink: 1, textAlign: "center", fontSize: typography.sizes.caption, color: colors.muted },
  tabLabelOn: { color: colors.primary, fontWeight: typography.weights.semibold },
  camWrap: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  cam: {
    width: layout.navAction,
    height: layout.navAction,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: borders.medium,
    borderColor: colors.white,
    marginTop: -layout.navActionOffset,
    ...shadows.fab,
  },
});
