import { hasValue } from "@/lib/format";

export type StatItem = {
  label: string;
  value?: unknown;
};

export function StatGrid({ stats }: { stats: StatItem[] }) {
  const visible = stats.filter((stat) => hasValue(stat.value));
  if (!visible.length) return null;

  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {visible.map((stat) => (
        <div key={stat.label} className="rounded-xl border border-line bg-paper px-4 py-3">
          <dt className="text-xs uppercase tracking-wide text-muted">{stat.label}</dt>
          <dd className="mt-1 font-medium">
            {Array.isArray(stat.value) ? stat.value.join(", ") : String(stat.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
