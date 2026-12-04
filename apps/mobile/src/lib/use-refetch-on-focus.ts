import { useContext, useEffect, useEffectEvent } from "react";
import { NavigationContext } from "expo-router/react-navigation";

/**
 * Refetches when the screen showing this section regains focus (back from another tab or a
 * pushed screen). Mounting is covered by the query's `refetchOnMount: "always"`, so a section
 * refetches each time it is selected too. No polling. Reads the context directly so views
 * rendered outside a navigator (tests) no-op.
 */
export function useRefetchOnFocus(refetch: () => unknown): void {
  const navigation = useContext(NavigationContext);
  const onFocus = useEffectEvent(() => {
    void refetch();
  });
  useEffect(() => {
    if (!navigation) return undefined;
    return navigation.addListener("focus" as never, () => onFocus());
  }, [navigation]);
}
