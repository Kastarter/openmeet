import type { Metadata } from "next";
import { StatusHomeButton, StatusPage } from "@/components/connect/status-page";

export const metadata: Metadata = {
  title: "Page not found | OpenMeet",
};

export default function NotFound() {
  return (
    <StatusPage
      actions={<StatusHomeButton />}
      description="The link may be broken, or the page may have moved. Check the address, or head back to Home."
      title="Page not found"
    />
  );
}
