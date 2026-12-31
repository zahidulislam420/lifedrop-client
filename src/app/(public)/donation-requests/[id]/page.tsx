import type { Metadata } from "next";
import { Suspense } from "react";
import { RequestDetails } from "@/components/requests/request-details";
import { LoadingState } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "Donation Request",
  description:
    "See the full details of a blood donation request and offer to donate if you are a match.",
};

export default function DonationRequestDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="page-container py-10 sm:py-14">
          <LoadingState label="Loading request details…" />
        </div>
      }
    >
      <RequestDetails />
    </Suspense>
  );
}
