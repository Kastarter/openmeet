import { Redirect } from "expo-router";

/** To-dos moved into the Notes tab; old links and pushes land there. */
export default function TodosRedirect() {
  return <Redirect href="/notes?view=todos" />;
}
