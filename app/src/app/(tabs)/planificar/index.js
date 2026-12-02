import { useLocalSearchParams } from "expo-router";
import PLA_09 from "../../../screens/PLA-09";

export default function Planificar() {
  const { fecha, comida, planId, porciones } = useLocalSearchParams();
  const unico = (valor) => Array.isArray(valor) ? valor[0] : valor;
  const fechaActiva = unico(fecha);
  const comidaActiva = unico(comida);
  const planIdActivo = unico(planId);
  const porcionesActivas = unico(porciones);
  return (
    <PLA_09
      key={`${fechaActiva || "semana-actual"}-${comidaActiva || "almuerzo"}-${planIdActivo || "sin-plan"}`}
      fecha={fechaActiva}
      comida={comidaActiva}
      planId={planIdActivo}
      porciones={porcionesActivas}
    />
  );
}
