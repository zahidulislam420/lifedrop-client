import type { Metadata } from "next";
import { AllRequests } from "@/components/dashboard/all-requests";

export const metadata: Metadata = {
  title: "All Blood Donation Requests",
  description: "Manage every blood donation request on LifeDrop.",
};

// Auth is checked in the client shell (DashboardShell), so this page cannot prerender its content.
export const instant = false;

export default function AllBloodDonationRequestsPage() {
  return <AllRequests />;
}
