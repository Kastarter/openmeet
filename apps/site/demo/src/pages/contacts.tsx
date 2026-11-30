// /contacts: app/(portal)/contacts/page.tsx reads the org directory with the
// viewer's favorites and renders ContactsShell.
import { ContactsShell } from "@/components/contacts-shell";
import { contactsDirectory } from "../mock/domains/contacts";

export default function ContactsPage() {
  return <ContactsShell contacts={contactsDirectory()} />;
}
