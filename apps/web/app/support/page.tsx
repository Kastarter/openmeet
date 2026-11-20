import type { Metadata } from "next";
import { SupportContent } from "./support-content";

export const metadata: Metadata = {
  description:
    "Contact support and browse answers to common questions.",
  title: "Support",
};

export default function SupportPage() {
  return <SupportContent />;
}
