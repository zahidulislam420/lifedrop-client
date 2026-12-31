import type { Metadata } from "next";
import { RequestForm } from "@/components/dashboard/request-form";

export const metadata: Metadata = {
  title: "Edit Donation Request",
  description: "Update the details of a blood donation request you posted on LifeDrop.",
};

// Auth is checked in the client shell (DashboardShell), so these pages cannot prerender their content.
export const instant = false;

export default async function EditDonationRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RequestForm mode="edit" requestId={id} />;
}
