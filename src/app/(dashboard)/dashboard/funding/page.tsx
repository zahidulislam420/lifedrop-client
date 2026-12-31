import type { Metadata } from "next";
import { Suspense } from "react";
import { Funding } from "@/components/dashboard/funding";
import { LoadingState } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "Funding",
  description: "Support LifeDrop and review every contribution to the blood donation network.",
};

// Auth is checked in the client shell (DashboardShell), so this page cannot prerender its content.
export const instant = false;

export default function FundingPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-border/70 bg-surface p-6 sm:p-8">
          <LoadingState label="Loading funding…" />
        </div>
      }
    >
      <Funding />
    </Suspense>
  );
}
