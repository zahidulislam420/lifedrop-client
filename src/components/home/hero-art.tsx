import { HeartPulse } from "lucide-react";
import { BloodGroupBadge } from "@/components/ui/blood-group-badge";

/**
 * Purely decorative hero artwork: a blood drop centred on concentric pulse
 * rings, with two small factual floating cards. No photographs.
 */
export function HeroArt() {
  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[24rem] sm:max-w-[26rem]"
      aria-hidden="false"
    >
      {/* Soft red glow */}
      <div aria-hidden className="hero-glow absolute -inset-10 rounded-full" />

      {/* Pulse rings */}
      <div aria-hidden className="absolute inset-[6%] rounded-full border border-brand/15" />
      <div aria-hidden className="absolute inset-[20%] rounded-full border border-brand/20" />
      <div
        aria-hidden
        className="absolute inset-[34%] rounded-full border border-brand/30 bg-brand-soft"
      />

      {/* Core drop */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          aria-hidden
          className="flex size-[34%] items-center justify-center rounded-full bg-brand shadow-2xl shadow-brand/40"
        >
          <svg viewBox="0 0 100 100" className="size-[52%] text-white" aria-hidden>
            <path
              fill="currentColor"
              d="M50 8C50 8 20 42 20 62a30 30 0 0 0 60 0C80 42 50 8 50 8Z"
            />
            <path
              fill="none"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="5"
              strokeLinecap="round"
              d="M36 62c0 5 3 9 7 11"
            />
          </svg>
        </div>
      </div>

      {/* Heartbeat line */}
      <svg
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-[10%] h-10 w-full text-brand/60"
        aria-hidden
      >
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points="0,30 118,30 134,30 148,8 164,52 178,20 190,30 262,30 274,30 286,12 298,48 310,30 400,30"
        />
      </svg>

      {/* Floating card: universal donor */}
      <div className="absolute right-0 top-2 flex items-center gap-2.5 rounded-2xl border border-border bg-surface/95 px-3 py-2.5 shadow-xl shadow-black/30 backdrop-blur sm:-right-2">
        <BloodGroupBadge group="O-" size="sm" />
        <div className="leading-tight">
          <p className="text-xs font-semibold text-foreground">Universal donor</p>
          <p className="text-[11px] text-muted">O− can help every group</p>
        </div>
      </div>

      {/* Floating card: lives saved */}
      <div className="absolute bottom-2 left-0 flex items-center gap-3 rounded-2xl border border-border bg-surface/95 px-3.5 py-3 shadow-xl shadow-black/30 backdrop-blur sm:-left-2">
        <span className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand-bright">
          <HeartPulse className="size-4" aria-hidden />
        </span>
        <div className="leading-tight">
          <p className="font-display text-sm font-bold text-foreground">Up to 3 lives</p>
          <p className="text-[11px] text-muted">from a single donation</p>
        </div>
      </div>
    </div>
  );
}
