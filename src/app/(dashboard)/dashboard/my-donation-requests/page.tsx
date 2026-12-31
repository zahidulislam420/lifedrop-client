import type { Metadata } from "next";
import { MyRequests } from "@/components/dashboard/my-requests";

export const metadata: Metadata = {
  title: "My Donation Requests",
  description: "Manage every blood donation request you have posted on LifeDrop.",
};

export default function MyDonationRequestsPage() {
  return <MyRequests />;
}
