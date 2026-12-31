import type { Metadata } from "next";
import Link from "next/link";
import { Droplet } from "lucide-react";
import { DonorSearch } from "@/components/donors/donor-search";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Search Donors",
  description:
    "Search LifeDrop donors by blood group, district and upazila to find a match near you.",
};

export default function DonorSearchPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-surface/40">
        <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0" />
        <div className="page-container relative py-10 sm:py-14">
          <PageHeader
            eyebrow="Find donors"
            title="Search Donors"
            description="Filter active LifeDrop donors by blood group and location. Pick a district and upazila, or search by blood group across the country."
            actions={
              <Link
                href="/donation-requests"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <Droplet aria-hidden="true" className="size-4 text-brand" />
                Browse requests
              </Link>
            }
          />
        </div>
      </section>

      <section className="page-container py-8 sm:py-12">
        <DonorSearch />
      </section>
    </>
  );
}
