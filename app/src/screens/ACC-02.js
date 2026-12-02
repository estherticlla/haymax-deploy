import { useState } from "react";
import { View, StyleSheet } from "react-native";
import Screen from "../components/Screen";
import Button from "../components/Button";
import AuthHeader, { AuthContainer } from "../components/AuthHeader";
import * as K from "../components/kit";
import { go } from "../lib/nav";
import { spacing } from "../tokens";
import { login } from "../lib/api";

export default function ACC_02() {
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const entrarCuenta = async () => {
    const email = correo.trim().toLowerCase();
    if (!email || !clave) {
      setError("Ingresa tu correo y contraseña.");
      return;
    }
    setCargando(true);
    setError("");
    try {
      await login(email, clave);
      go("INI-01");
    } catch (e) {
      const msg = String((e && e.message) || "");
      const sinRed = /fetch|failed|network|conectar/i.test(msg);
      setError(
        sinRed
          ? "No se pudo conectar con el servidor. Revisa que la API esté activa."
          : msg || "No se pudo iniciar sesión. Revisa tu correo y contraseña."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <Screen id="ACC-02" name="Iniciar sesión" contentBottomPadding={spacing.lg}>
      <AuthContainer>
        <AuthHeader
          title="Bienvenido de nuevo"
          subtitle="Ingresa con tu cuenta de Haymax para acceder a tu despensa y tus planes."
        />
        <View style={styles.form}>
          <K.InputField
            label="Correo electrónico"
            placeholder="tucorreo@ejemplo.com"
            value={correo}
            onChangeText={setCorreo}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
          />
          <K.InputField
            label="Contraseña"
            placeholder="Tu contraseña"
            value={clave}
            onChangeText={setClave}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={entrarCuenta}
          />
        </View>

        <View style={styles.actions}>
          {error ? <K.Note text={error} alerta /> : null}
          <Button
            label={cargando ? "Iniciando sesión…" : "Iniciar sesión"}
            full
            loading={cargando}
            onPress={entrarCuenta}
            disabled={cargando}
          />
        </View>
        <View style={styles.footer}>
          <K.LinkText
            label="¿No tienes cuenta? Regístrate"
            align="CENTER"
            onPress={() => go("ACC-03")}
          />
        </View>
      </AuthContainer>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
    marginBottom: spacing.authSection,
  },
  actions: {
    gap: spacing.md,
  },
  footer: {
    marginTop: spacing.md,
  },
});