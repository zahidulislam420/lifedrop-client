import type { Metadata } from "next";
import { DashboardHome } from "@/components/dashboard/dashboard-home";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Your LifeDrop dashboard — track blood donation requests, find donors, and monitor users, funding and requests.",
};

// Auth is checked in the client shell (DashboardShell), so these pages cannot prerender their content.
export const instant = false;

export default function DashboardPage() {
  return <DashboardHome />;
}
