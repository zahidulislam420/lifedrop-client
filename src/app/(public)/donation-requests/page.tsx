import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, Search } from "lucide-react";
import { PublicRequestBrowser } from "@/components/requests/public-request-browser";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Donation Requests",
  description:
    "Browse pending blood donation requests from across Bangladesh. Find someone near you who needs blood and donate today.",
};

export default function DonationRequestsPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0" />
        <div className="page-container relative py-10 sm:py-14">
          <PageHeader
            eyebrow="Pending requests"
            title="Donation Requests"
            description="People across Bangladesh who need blood right now. Open a request to see the full details and donate."
            actions={
              <>
                <Link
                  href="/search"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <Search aria-hidden="true" className="size-4" />
                  Search Donors
                </Link>
                <Link
                  href="/dashboard/create-donation-request"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-accent-foreground transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <ClipboardList aria-hidden="true" className="size-4" />
                  Post a request
                </Link>
              </>
            }
          />
        </div>
      </section>

      <section className="page-container py-10 sm:py-14">
        <PublicRequestBrowser />
      </section>
    </>
  );
}
