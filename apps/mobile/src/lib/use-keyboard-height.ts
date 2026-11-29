import { useEffect, useState } from "react";
import { Keyboard, Platform } from "react-native";

/**
 * The iOS keyboard's height while it is up (0 otherwise). Bottom sheets use
 * it to lift their content; Android resizes the window itself, so it stays 0
 * there.
 */
export function useKeyboardHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (Platform.OS !== "ios") return undefined;
    const show = Keyboard.addListener("keyboardWillShow", (event) => setHeight(event.endCoordinates.height));
    const hide = Keyboard.addListener("keyboardWillHide", () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}
