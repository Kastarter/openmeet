import { Redirect } from "expo-router";
import { sectionLink } from "@/lib/section-link";

export default function RecordingsRedirect() {
  return <Redirect href={sectionLink("/meetings", "recordings")} />;
}
