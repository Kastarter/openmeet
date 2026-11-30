// /admin: app/(portal)/admin/page.tsx lists the organization's members (20 a
// page, searchable), feedback and settings, then renders AdminShell.
import { AdminShell } from "@/app/(portal)/admin/admin-shell";
import type { PageProps } from "../routes";
import { adminPageProps } from "../mock/domains/admin";

export default function AdminPage({ searchParams }: PageProps) {
  return <AdminShell {...adminPageProps(searchParams)} />;
}
