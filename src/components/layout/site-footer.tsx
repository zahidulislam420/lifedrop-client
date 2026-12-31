import { Droplet, HeartPulse, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/constants";

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/search", label: "Find Donors" },
  { href: "/#contact", label: "Contact Us" },
];

const ACCOUNT_LINKS = [
  { href: "/register", label: "Join as a Donor" },
  { href: "/login", label: "Login" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/create-donation-request", label: "Create a Request" },
];

async function getCurrentYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await getCurrentYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="page-container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        <div className="lg:col-span-2 lg:max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            LifeDrop connects blood donors with patients who need them — post a
            request, find donors near you, and give the gift of life in minutes.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            <li>
              <a
                href={`tel:${CONTACT_PHONE.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center gap-2.5 text-foreground transition-colors hover:text-brand"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand-soft-foreground">
                  <Phone className="size-4" aria-hidden />
                </span>
                {CONTACT_PHONE}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-2.5 text-foreground transition-colors hover:text-brand"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand-soft-foreground">
                  <Mail className="size-4" aria-hidden />
                </span>
                {CONTACT_EMAIL}
              </a>
            </li>
            <li className="inline-flex items-center gap-2.5 text-muted">
              <span className="flex size-8 items-center justify-center rounded-lg bg-surface-secondary text-muted">
                <MapPin className="size-4" aria-hidden />
              </span>
              Dhaka, Bangladesh
            </li>
          </ul>
        </div>

        <nav aria-label="Explore">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-foreground">
            Explore
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            {EXPLORE_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-muted transition-colors hover:text-brand"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Account">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-foreground">
            Get involved
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            {ACCOUNT_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-muted transition-colors hover:text-brand"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="page-container flex flex-col items-center justify-between gap-3 py-5 text-xs text-muted sm:flex-row">
          <p>© {year} LifeDrop. Every drop counts.</p>
          <p className="inline-flex items-center gap-1.5">
            <Droplet className="size-3.5 fill-brand text-brand" aria-hidden />
            Give blood. Give life.
            <HeartPulse className="ml-2 size-3.5 text-brand" aria-hidden />
          </p>
        </div>
      </div>
    </footer>
  );
}
