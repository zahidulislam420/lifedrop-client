import type { Metadata } from "next";
import { AllUsers } from "@/components/dashboard/all-users";

export const metadata: Metadata = {
  title: "All Users",
  description: "Manage LifeDrop accounts, roles and access.",
};

// Auth is checked in the client shell (DashboardShell), so this page cannot prerender its content.
export const instant = false;

export default function AllUsersPage() {
  return <AllUsers />;
}
