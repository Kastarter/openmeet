import { Redirect } from "expo-router";
import { sectionLink } from "@/lib/section-link";

/** To-dos moved into the Notes tab; old links and pushes land there. */
export default function TodosRedirect() {
  return <Redirect href={sectionLink("/notes", "todos")} />;
}
