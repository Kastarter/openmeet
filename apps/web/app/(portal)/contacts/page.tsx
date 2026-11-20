import type { Metadata } from "next";
import { getContactsDirectory } from "@/app/(portal)/contacts/data";
import { ContactsShell } from "@/components/contacts-shell";
import { requireCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Contacts",
};

export default async function ContactsPage() {
  const user = await requireCurrentUser();
  const contacts = await getContactsDirectory(user.id);

  return <ContactsShell contacts={contacts} />;
}
