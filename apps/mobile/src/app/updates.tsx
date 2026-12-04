import { Redirect } from "expo-router";
import { sectionLink } from "@/lib/section-link";

/** Updates lives in the Activity tab now; old links land there. */
export default function UpdatesRedirect() {
  return <Redirect href={sectionLink("/activity", "updates")} />;
}
