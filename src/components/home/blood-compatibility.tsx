import { BLOOD_GROUPS, CAN_DONATE_TO, CAN_RECEIVE_FROM } from "@/lib/constants";
import { BloodGroupBadge } from "@/components/ui/blood-group-badge";

/**
 * Compact whole-blood compatibility reference for all 8 blood groups.
 * Donor → recipients on the left, recipients → donors on the right.
 */
export function BloodCompatibility() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <caption className="sr-only">
            Blood group compatibility: which groups each donor can give to and receive from
          </caption>
          <thead>
            <tr className="border-b border-border bg-surface-secondary/70 text-xs uppercase tracking-wider text-muted">
              <th scope="col" className="px-5 py-3.5 font-semibold">
                Blood group
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold">
                Can donate to
              </th>
              <th scope="col" className="px-5 py-3.5 font-semibold">
                Can receive from
              </th>
            </tr>
          </thead>
          <tbody>
            {BLOOD_GROUPS.map((group) => (
              <tr
                key={group}
                className="border-b border-border/70 last:border-b-0 transition-colors hover:bg-surface-secondary/50"
              >
                <th scope="row" className="px-5 py-3.5 align-middle">
                  <BloodGroupBadge group={group} size="sm" />
                </th>
                <td className="px-5 py-3.5 align-middle">
                  <div className="flex flex-wrap gap-1.5">
                    {CAN_DONATE_TO[group].map((target) => (
                      <span
                        key={target}
                        className="inline-flex min-w-9 items-center justify-center rounded-md border border-border bg-background px-2 py-1 font-display text-xs font-semibold tabular-nums text-foreground"
                      >
                        {target}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-3.5 align-middle">
                  <div className="flex flex-wrap gap-1.5">
                    {CAN_RECEIVE_FROM[group].map((source) => (
                      <span
                        key={source}
                        className="inline-flex min-w-9 items-center justify-center rounded-md border border-border bg-background px-2 py-1 font-display text-xs font-semibold tabular-nums text-foreground"
                      >
                        {source}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-border bg-surface-secondary/40 px-5 py-3 text-xs leading-relaxed text-muted">
        Whole-blood compatibility reference. Hospitals may use different rules for plasma or
        platelets — always follow the treating doctor&apos;s guidance.
      </p>
    </div>
  );
}
