"use client";

import { Button, Dropdown, Label } from "@heroui/react";
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useToast } from "@/components/providers/toast-provider";
import { Logo } from "@/components/ui/logo";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useAuth } from "@/lib/auth-context";

interface NavLink {
  href: string;
  label: string;
}

function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { toast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [menuPathname, setMenuPathname] = useState(pathname);
  // Close the mobile menu when the route changes (adjusted during render, no effect needed).
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setMenuOpen(false);
  }

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const links: NavLink[] = user
    ? [
        { href: "/donation-requests", label: "Donation Requests" },
        { href: "/dashboard/funding", label: "Funding" },
      ]
    : [{ href: "/donation-requests", label: "Donation Requests" }];

  async function handleAccountAction(key: React.Key) {
    if (key === "dashboard") {
      router.push("/dashboard");
      return;
    }
    if (key === "logout") {
      setLoggingOut(true);
      try {
        await logout();
        toast({ title: "You have been logged out", variant: "info" });
        router.push("/");
        router.refresh();
      } finally {
        setLoggingOut(false);
      }
    }
  }

  async function handleMobileLogout() {
    setLoggingOut(true);
    try {
      await logout();
      setMenuOpen(false);
      toast({ title: "You have been logged out", variant: "info" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="page-container flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 md:flex"
        >
          {links.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                  active
                    ? "bg-brand-soft text-brand-soft-foreground"
                    : "text-muted hover:bg-surface-secondary hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {loading ? (
            <span
              className="hidden size-9 animate-pulse rounded-full bg-surface-secondary md:inline-block"
              aria-hidden
            />
          ) : user ? (
            <div className="hidden md:block">
              <Dropdown>
                <Button
                  variant="ghost"
                  aria-label={`Account menu for ${user.name}`}
                  className="h-10 gap-2 rounded-full pl-1 pr-2 text-foreground"
                >
                  <UserAvatar src={user.avatar} name={user.name} size="sm" />
                  <span className="max-w-[10rem] truncate text-sm font-medium">
                    {user.name}
                  </span>
                  <ChevronDown className="size-4 text-muted" aria-hidden />
                </Button>
                <Dropdown.Popover placement="bottom end">
                  <Dropdown.Menu
                    onAction={handleAccountAction}
                    disabledKeys={loggingOut ? ["dashboard", "logout"] : []}
                  >
                    <Dropdown.Item id="dashboard" textValue="Dashboard">
                      <LayoutDashboard className="size-4 text-muted" aria-hidden />
                      <Label>Dashboard</Label>
                    </Dropdown.Item>
                    <Dropdown.Item
                      id="logout"
                      textValue="Logout"
                      variant="danger"
                    >
                      <LogOut className="size-4" aria-hidden />
                      <Label>Logout</Label>
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            </div>
          ) : (
            <Button
              variant="primary"
              size="sm"
              className="hidden md:inline-flex"
              onPress={() => router.push("/login")}
            >
              <LogIn className="size-4" aria-hidden />
              Login
            </Button>
          )}

          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X className="size-5" aria-hidden />
            ) : (
              <Menu className="size-5" aria-hidden />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="mobile-menu"
          className="border-t border-border bg-background md:hidden"
        >
          <nav
            aria-label="Mobile"
            className="page-container flex flex-col gap-1 py-3"
          >
            {links.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-brand-soft text-brand-soft-foreground"
                      : "text-foreground hover:bg-surface-secondary"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="mt-2 border-t border-border pt-3">
              {user ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2.5">
                    <UserAvatar src={user.avatar} name={user.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface-secondary"
                  >
                    <LayoutDashboard className="size-4 text-muted" aria-hidden />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleMobileLogout}
                    disabled={loggingOut}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-danger transition-colors hover:bg-danger-soft disabled:opacity-60"
                  >
                    <LogOut className="size-4" aria-hidden />
                    {loggingOut ? "Logging out…" : "Logout"}
                  </button>
                </div>
              ) : (
                <Button
                  variant="primary"
                  fullWidth
                  onPress={() => router.push("/login")}
                >
                  <LogIn className="size-4" aria-hidden />
                  Login
                </Button>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
