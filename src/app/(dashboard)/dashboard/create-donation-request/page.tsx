import type { Metadata } from "next";
import { RequestForm } from "@/components/dashboard/request-form";

export const metadata: Metadata = {
  title: "Create Donation Request",
  description: "Post a blood donation request so donors near you can find and accept it.",
};

export default function CreateDonationRequestPage() {
  return <RequestForm mode="create" />;
}
