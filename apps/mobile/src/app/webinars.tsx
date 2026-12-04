import { Redirect } from "expo-router";
import { sectionLink } from "@/lib/section-link";

export default function WebinarsRedirect() {
  return <Redirect href={sectionLink("/meetings", "webinars")} />;
}
