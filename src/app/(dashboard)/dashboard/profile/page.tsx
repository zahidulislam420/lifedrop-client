import type { Metadata } from "next";
import { ProfileForm } from "@/components/dashboard/profile-form";

export const metadata: Metadata = {
  title: "Profile",
  description: "View and update your LifeDrop profile details.",
};

// Auth is checked in the client shell (DashboardShell), so this page cannot prerender its content.
export const instant = false;

export default function ProfilePage() {
  return <ProfileForm />;
}
