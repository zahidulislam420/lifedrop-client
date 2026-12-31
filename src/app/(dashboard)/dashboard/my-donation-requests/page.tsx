import type { Metadata } from "next";
import { MyRequests } from "@/components/dashboard/my-requests";

export const metadata: Metadata = {
  title: "My Donation Requests",
  description: "Manage every blood donation request you have posted on LifeDrop.",
};

// Auth is checked in the client shell (DashboardShell), so these pages cannot prerender their content.
export const instant = false;

export default function MyDonationRequestsPage() {
  return <MyRequests />;
}
