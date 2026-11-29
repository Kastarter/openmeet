import { Redirect } from "expo-router";
import { useSession } from "@/lib/session";

/**
 * Any link the app has no screen for (an old or mistyped `openmeet://` link)
 * lands where a launch would, instead of expo-router's "Unmatched Route" page.
 */
export default function NotFound() {
  const { state } = useSession();
  if (state.status === "loading") return null;
  return <Redirect href={state.status === "signedIn" ? "/chat" : "/connect"} />;
}
