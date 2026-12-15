import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  PackageCheck,
} from "lucide-react";

interface DashboardStatsProps {
  totalOrders: number;
  pendingOrders: number;
  activeOrders: number;
  completedOrders: number;
}

const stats = [
  {
    key: "total",
    label: "Total orders",
    icon: ClipboardList,
    tint: "text-ink",
  },
  {
    key: "pending",
    label: "Pending requests",
    icon: Clock3,
    tint: "text-ochre",
  },
  {
    key: "active",
    label: "Active rentals",
    icon: PackageCheck,
    tint: "text-sage",
  },
  {
    key: "completed",
    label: "Completed rentals",
    icon: CheckCircle2,
    tint: "text-rust",
  },
];

export default function DashboardStats({
  totalOrders,
  pendingOrders,
  activeOrders,
  completedOrders,
}: DashboardStatsProps) {
  const values: Record<string, number> = {
    total: totalOrders,
    pending: pendingOrders,
    active: activeOrders,
    completed: completedOrders,
  };

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div key={stat.key} className="border border-ink/15 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-stone">{stat.label}</p>

                <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-ink">
                  {values[stat.key]}
                </p>
              </div>

              {/* Icon */}

              <div
                className={`flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper ${stat.tint}`}
              >
                <Icon className="size-5" />
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
