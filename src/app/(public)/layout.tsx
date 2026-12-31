import type { ReactNode } from "react";
import { Suspense } from "react";
import { ChatWidget } from "@/components/layout/chat-widget";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Suspense
        fallback={
          <div
            className="sticky top-0 z-40 h-16 border-b border-border bg-background"
            aria-hidden="true"
          />
        }
      >
        <SiteHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <ChatWidget />
    </div>
  );
}
