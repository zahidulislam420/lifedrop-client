import type { ReactNode } from "react";
import { Suspense } from "react";
import {
  DashboardLoadingShell,
  DashboardShell,
} from "@/components/dashboard/dashboard-shell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  // The shell reads the current pathname, so it streams in after the static shell.
  return (
    <Suspense fallback={<DashboardLoadingShell />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
