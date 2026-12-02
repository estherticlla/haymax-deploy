import { View } from "react-native";
import * as K from "./kit";
import { REGIONES, etiquetaRegion, valorDeEtiquetaRegion } from "../lib/regiones";

export default function RegionSelect({
  label = "Región",
  value = null,
  onChange,
  disabled = false,
}) {
  return (
    <View>
      <K.TextLine text={label} bold />
      <K.SegmentedControl
        items={REGIONES.map(({ label: regionLabel }) => regionLabel)}
        active={etiquetaRegion(value)}
        onPressItem={(regionLabel) => onChange?.(valorDeEtiquetaRegion(regionLabel))}
        disabled={disabled}
        accessibilityRole="radio"
        groupRole="radiogroup"
        groupLabel={label}
        minTarget
        hintItem="Elige una región del Perú"
      />
    </View>
  );
}
