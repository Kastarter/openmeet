// /profile: app/(portal)/profile/page.tsx reads the profile row and renders
// ProfilePageShell.
import { ProfilePageShell } from "@/components/profile-page-shell";
import { profileProps } from "../mock/domains/profile";

export default function ProfilePage() {
  return <ProfilePageShell profile={profileProps()} />;
}
