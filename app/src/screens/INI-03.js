import { useState } from "react";
import Screen from "../components/Screen";
import RegionSelect from "../components/RegionSelect";
import * as K from "../components/kit";
import { go } from "../lib/nav";
import useApi from "../hooks/useApi";
import { actualizarPerfil, getRecetasPorRegion, getSesion } from "../lib/api";
import { anunciar } from "../lib/a11y";
import { etiquetaRegion } from "../lib/regiones";
import { soles } from "../lib/domain";
import { leerPreferencias, filtrarRecetasPorPreferencias } from "../lib/preferencias";

const NOMBRE = "Recetas por región";

export default function INI_03() {
  const [guardandoRegion, setGuardandoRegion] = useState(false);
  const [errorRegion, setErrorRegion] = useState("");
  const { data, loading, error, recargar } = useApi(async () => {
    const sesion = await getSesion();
    const region = (sesion && (sesion.region || (sesion.user && sesion.user.region))) || null;
    if (!region) return { region: null, recetas: [] };
    const [recetas, preferencias] = await Promise.all([
      getRecetasPorRegion(region),
      leerPreferencias(),
    ]);
    return {
      region,
      recetas: filtrarRecetasPorPreferencias(recetas || [], preferencias),
    };
  });

  const cambiarRegion = async (region) => {
    if (guardandoRegion || !region || (data && region === data.region)) return;
    setGuardandoRegion(true);
    setErrorRegion("");
    try {
      await actualizarPerfil({ region });
      anunciar(`Región actualizada a ${etiquetaRegion(region)}`);
      recargar();
    } catch (e) {
      const mensaje = (e && e.message) || "No se pudo guardar la región.";
      setErrorRegion(mensaje);
      anunciar(mensaje);
    } finally {
      setGuardandoRegion(false);
    }
  };

  if (loading && !data) {
    return (
      <Screen id="INI-03" name={NOMBRE}>
        <K.Loading text="Buscando recetas por región…" />
      </Screen>
    );
  }
  if (error && !data) {
    return (
      <Screen id="INI-03" name={NOMBRE}>
        <K.ErrorState text={error.message || String(error)} onRetry={recargar} />
      </Screen>
    );
  }

  const region = data && data.region;
  const recetas = (data && data.recetas) || [];

  return (
    <Screen id="INI-03" name={NOMBRE} statusError={error} onRetry={recargar}>
      <K.SectionTitle
        title={region ? `Recetas de ${etiquetaRegion(region)}` : "Elige una región"}
        action={region ? "Actualizar" : undefined}
        onPress={region ? recargar : undefined}
      />
      <RegionSelect
        label="Región de recomendaciones"
        value={region}
        onChange={cambiarRegion}
        disabled={guardandoRegion}
      />
      {errorRegion ? <K.Note text={errorRegion} alerta /> : null}
      {!region ? (
        <K.Note text="Selecciona Costa, Sierra o Selva para ver recetas regionales." />
      ) : recetas.length === 0 ? (
        <K.EmptyState
          title={`Sin recetas para ${etiquetaRegion(region)}`}
          sub="Prueba otra región o vuelve más tarde."
        />
      ) : (
        recetas.map((r) => (
          <K.PhotoCard
            key={r.id}
            imagen={r.imagen}
            title={r.nombre}
            sub={`Plato típico · rinde ${r.porciones} porciones`}
            price={`${soles(r.precio / (r.porciones || 1))} /poc.`}
            time={`${r.minutos} min`}
            status={r.disponible ? "Se puede preparar" : `Falta ${r.faltantes_count} ingrediente${r.faltantes_count > 1 ? "s" : ""}`}
            statusTone={r.disponible ? undefined : "amber"}
            cta="Ver →"
            onPress={() => go("REC-02", { receta: r.id })}
          />
        ))
      )}
    </Screen>
  );
}
