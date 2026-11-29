import { Redirect } from "expo-router";
import { useSession } from "@/lib/session";

/** `/` (app launch) goes to Chat when signed in, otherwise to Connect. */
export default function Index() {
  const { state } = useSession();
  if (state.status === "loading") return null;
  return <Redirect href={state.status === "signedIn" ? "/chat" : "/connect"} />;
}
