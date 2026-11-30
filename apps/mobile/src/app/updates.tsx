import { Redirect } from "expo-router";

/** Updates lives in the Activity tab now; old links land there. */
export default function UpdatesRedirect() {
  return <Redirect href="/activity?view=updates" />;
}
