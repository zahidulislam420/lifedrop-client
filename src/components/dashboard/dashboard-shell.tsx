"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import {
  ClipboardList,
  Droplet,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import { RoleChip } from "@/components/ui/chips";
import { Logo } from "@/components/ui/logo";
import { SkeletonBlock } from "@/components/ui/states";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useAuth } from "@/lib/auth-context";
import type { UserRole } from "@/lib/constants";
import type { User } from "@/lib/types";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  donor: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      href: "/dashboard/my-donation-requests",
      label: "My Donation Requests",
      icon: Droplet,
    },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Request",
      icon: PlusCircle,
    },
    { href: "/dashboard/funding", label: "Funding", icon: HeartHandshake },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  volunteer: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Blood Donation Requests",
      icon: ClipboardList,
    },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Request",
      icon: PlusCircle,
    },
    { href: "/dashboard/funding", label: "Funding", icon: HeartHandshake },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Blood Donation Requests",
      icon: ClipboardList,
    },
    { href: "/dashboard/all-users", label: "All Users", icon: Users },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Request",
      icon: PlusCircle,
    },
    { href: "/dashboard/funding", label: "Funding", icon: HeartHandshake },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
};

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  if (href === "/dashboard/create-donation-request") {
    return (
      pathname === href ||
      pathname.startsWith(`${href}/`) ||
      pathname.startsWith("/dashboard/edit-donation-request")
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardLoadingShell() {
  return (
    <div className="flex min-h-dvh bg-background">
      <div className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface p-5 lg:flex">
        <SkeletonBlock className="h-8 w-32" />
        <div className="mt-10 space-y-2">
          {Array.from({ length: 5 }, (_, i) => (
            <SkeletonBlock key={i} className="h-10 w-full" />
          ))}
        </div>
      </div>
      <div
        role="status"
        aria-live="polite"
        className="flex-1 px-4 py-6 sm:px-8 lg:px-10"
      >
        <span className="sr-only">Checking your session…</span>
        <SkeletonBlock className="h-8 w-56" />
        <SkeletonBlock className="mt-3 h-4 w-80 max-w-full" />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <SkeletonBlock key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

interface SidebarContentProps {
  user: User;
  pathname: string;
  loggingOut: boolean;
  onLogout: () => void;
}

function SidebarContent({
  user,
  pathname,
  loggingOut,
  onLogout,
}: SidebarContentProps) {
  const items = NAV_BY_ROLE[user.role];
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center border-b border-border px-5">
        <Logo href="/dashboard" />
      </div>

      <nav aria-label="Dashboard" className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[0.68rem] font-semibold tracking-[0.18em] text-muted uppercase">
          Menu
        </p>
        <ul className="flex flex-col gap-1">
          {items.map((item) => {
            const active = isActivePath(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                    active
                      ? "bg-brand-soft text-brand-soft-foreground"
                      : "text-muted hover:bg-surface-secondary hover:text-foreground"
                  }`}
                >
                  <Icon className="size-[18px] shrink-0" aria-hidden />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-border p-4">
        <div className="flex items-center gap-3">
          <UserAvatar src={user.avatar} name={user.name} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {user.name}
            </p>
            <div className="mt-1">
              <RoleChip role={user.role} />
            </div>
          </div>
        </div>
        <Button
          variant="tertiary"
          fullWidth
          className="mt-3 justify-start gap-2"
          isPending={loggingOut}
          onPress={onLogout}
        >
          <LogOut className="size-4" aria-hidden />
          Logout
        </Button>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { toast } = useToast();
  const [loggingOut, setLoggingOut] = useState(false);
  // Which route the mobile drawer was opened on — navigating closes it without an effect.
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const drawerOpen = drawerPath === pathname;

  useEffect(() => {
    if (loading || user) return;
    const next = pathname.startsWith("/dashboard") ? pathname : "";
    router.replace(
      next ? `/login?next=${encodeURIComponent(next)}` : "/login",
    );
  }, [loading, user, pathname, router]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      setDrawerPath(null);
      toast({ title: "You have been logged out", variant: "info" });
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  if (loading || !user) {
    return <DashboardLoadingShell />;
  }

  return (
    <div className="min-h-dvh bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-surface lg:block">
        <SidebarContent
          user={user}
          pathname={pathname}
          loggingOut={loggingOut}
          onLogout={handleLogout}
        />
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-md lg:hidden">
        <Logo href="/dashboard" />
        <button
          type="button"
          aria-label="Open navigation"
          aria-expanded={drawerOpen}
          aria-controls="dashboard-mobile-sidebar"
          onClick={() => setDrawerPath(pathname)}
          className="inline-flex size-11 items-center justify-center rounded-xl border border-border text-foreground transition-colors hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <Menu className="size-5" aria-hidden />
        </button>
      </header>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-background/70 backdrop-blur-sm"
            onClick={() => setDrawerPath(null)}
          />
          <aside
            id="dashboard-mobile-sidebar"
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-2xl shadow-black/40"
          >
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setDrawerPath(null)}
              className="absolute top-3.5 right-3 z-10 inline-flex size-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <X className="size-5" aria-hidden />
            </button>
            <SidebarContent
              user={user}
              pathname={pathname}
              loggingOut={loggingOut}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
