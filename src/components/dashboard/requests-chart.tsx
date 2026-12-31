"use client";

import { useState } from "react";
import { Tabs } from "@heroui/react";
import { BarChart3, Table2 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { formatNumber } from "@/lib/format";
import type { ChartPoint, DashboardStats } from "@/lib/types";

type ChartRange = keyof DashboardStats["chart"];
type ChartView = "chart" | "table";

interface RangeMeta {
  id: ChartRange;
  label: string;
  description: string;
  period: string;
}

const RANGES: RangeMeta[] = [
  {
    id: "daily",
    label: "Daily",
    description: "Requests posted per day over the last 7 days.",
    period: "day",
  },
  {
    id: "weekly",
    label: "Weekly",
    description: "Requests posted per week over the last 6 weeks.",
    period: "week",
  },
  {
    id: "monthly",
    label: "Monthly",
    description: "Requests posted per month over the last 6 months.",
    period: "month",
  },
];

/** Keeps weekly axis labels short ("This week" → "This wk", "Wk Nov 24" → "Nov 24"). */
function formatAxisLabel(label: string, range: ChartRange): string {
  if (range !== "weekly") return label;
  if (label === "This week") return "This wk";
  return label.replace(/^Wk\s+/, "");
}

function requestNoun(count: number): string {
  return count === 1 ? "request" : "requests";
}

// Recharts clones this element with the tooltip props at render time, so they arrive optional.
function ChartTooltip({
  active,
  payload,
  label,
}: Partial<TooltipContentProps<number, string>>) {
  if (!active || !payload || payload.length === 0) return null;
  const value = Number(payload[0]?.value ?? 0);
  return (
    <div className="rounded-xl border border-border bg-surface-secondary px-3 py-2 shadow-lg">
      <p className="font-display text-base font-bold leading-none text-foreground">
        {formatNumber(value)}
        <span className="ml-1 text-xs font-medium text-muted">{requestNoun(value)}</span>
      </p>
      <p className="mt-1 text-xs text-muted">{String(label ?? "")}</p>
    </div>
  );
}

function RangeChart({ meta, points }: { meta: RangeMeta; points: ChartPoint[] }) {
  const total = points.reduce((sum, point) => sum + point.count, 0);
  const summary = points.map((point) => `${point.label}: ${point.count}`).join("; ");
  const ariaLabel = `${meta.description} ${formatNumber(total)} ${requestNoun(total)} in total. ${summary}.`;

  return (
    <div role="img" aria-label={ariaLabel} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 8, right: 4, bottom: 0, left: -8 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="label"
            tickFormatter={(value: string) => formatAxisLabel(value, meta.id)}
            tickLine={false}
            axisLine={{ stroke: "var(--border)" }}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            tickMargin={10}
            interval={0}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            width={36}
          />
          <Tooltip
            cursor={{ fill: "var(--fill)" }}
            content={<ChartTooltip />}
            wrapperStyle={{ outline: "none" }}
          />
          <Bar
            dataKey="count"
            name="Requests"
            fill="var(--brand)"
            activeBar={{ fill: "var(--brand-bright)" }}
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function RangeTable({ meta, points }: { meta: RangeMeta; points: ChartPoint[] }) {
  return (
    <div className="h-64 overflow-y-auto rounded-xl border border-border/70">
      <table className="w-full text-sm">
        <caption className="sr-only">
          Blood donation requests per {meta.period} — {meta.description}
        </caption>
        <thead className="sticky top-0 bg-surface-secondary">
          <tr className="border-b border-border text-left text-xs tracking-wider text-muted uppercase">
            <th scope="col" className="px-4 py-2.5 font-semibold">
              Period
            </th>
            <th scope="col" className="px-4 py-2.5 text-right font-semibold">
              Requests
            </th>
          </tr>
        </thead>
        <tbody>
          {points.length === 0 ? (
            <tr>
              <td colSpan={2} className="px-4 py-6 text-center text-muted">
                No requests in this period yet.
              </td>
            </tr>
          ) : (
            points.map((point) => (
              <tr key={point.label} className="border-b border-border/60 last:border-0">
                <th scope="row" className="px-4 py-2.5 text-left font-medium text-foreground">
                  {point.label}
                </th>
                <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                  {formatNumber(point.count)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function RequestsChart({ chart }: { chart: DashboardStats["chart"] }) {
  const [range, setRange] = useState<ChartRange>("daily");
  const [view, setView] = useState<ChartView>("chart");
  const activeMeta = RANGES.find((item) => item.id === range) ?? RANGES[0];

  return (
    <section
      aria-labelledby="requests-chart-heading"
      className="mt-6 rounded-2xl border border-border/70 bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="requests-chart-heading"
            className="font-display text-lg font-bold tracking-tight text-foreground"
          >
            Blood donation requests
          </h2>
          <p className="mt-1 text-sm text-muted">{activeMeta.description}</p>
        </div>
        <button
          type="button"
          aria-pressed={view === "table"}
          onClick={() => setView((current) => (current === "chart" ? "table" : "chart"))}
          className="inline-flex h-9 shrink-0 items-center gap-2 self-start rounded-full border border-border bg-surface px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {view === "chart" ? (
            <Table2 aria-hidden="true" className="size-4" />
          ) : (
            <BarChart3 aria-hidden="true" className="size-4" />
          )}
          {view === "chart" ? "Show table" : "Show chart"}
        </button>
      </div>

      <Tabs
        selectedKey={range}
        onSelectionChange={(key) => setRange(key as ChartRange)}
        variant="secondary"
        className="mt-4 w-full"
      >
        <Tabs.ListContainer>
          <Tabs.List aria-label="Time range">
            {RANGES.map((item) => (
              <Tabs.Tab key={item.id} id={item.id}>
                {item.label}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>

        {RANGES.map((item) => (
          <Tabs.Panel key={item.id} id={item.id} className="pt-4">
            {view === "chart" ? (
              <RangeChart meta={item} points={chart[item.id]} />
            ) : (
              <RangeTable meta={item} points={chart[item.id]} />
            )}
          </Tabs.Panel>
        ))}
      </Tabs>
    </section>
  );
}
