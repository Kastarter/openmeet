import { Redirect } from "expo-router";

export default function WebinarsRedirect() {
  return <Redirect href="/meetings?view=webinars" />;
}
