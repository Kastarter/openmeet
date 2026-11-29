import { SymbolView, type AndroidSymbol, type SFSymbol, type SymbolWeight } from "expo-symbols";
import type { ColorValue, StyleProp, ViewStyle } from "react-native";

export interface IconName {
  android: AndroidSymbol;
  ios: SFSymbol;
}

/** SF Symbols on iOS, Material Symbols on Android. */
export function Icon({
  color,
  name,
  size = 20,
  style,
  weight,
}: {
  color: ColorValue;
  name: IconName;
  size?: number;
  style?: StyleProp<ViewStyle>;
  weight?: SymbolWeight;
}) {
  return <SymbolView name={name} size={size} style={style} tintColor={color} weight={weight} />;
}
