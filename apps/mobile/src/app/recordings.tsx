import { Redirect } from "expo-router";

export default function RecordingsRedirect() {
  return <Redirect href="/meetings?view=recordings" />;
}
