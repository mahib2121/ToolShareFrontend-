import Link from "next/link";
import { ArrowRight, ClipboardList, Search, User } from "lucide-react";

const actions = [
  {
    title: "Find a tool",
    description: "Explore tools available for rental",
    href: "/tools",
    icon: Search,
  },
  {
    title: "View my orders",
    description: "Track your rental requests",
    href: "/renter/orders",
    icon: ClipboardList,
  },
  {
    title: "Update profile",
    description: "Manage your account information",
    href: "/renter/profile",
    icon: User,
  },
];

export default function QuickActions() {
  return (
    <section className="mt-8">
      {/* ================= HEADER ================= */}

      <div className="mb-4">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
          Quick actions
        </h2>

        <p className="mt-1 text-sm text-stone">
          Quickly access the things you use most
        </p>
      </div>

      {/* ================= ACTION CARDS ================= */}

      <div className="grid gap-4 md:grid-cols-3">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.title}
              href={action.href}
              className="group flex flex-col border border-ink/15 bg-white p-5 transition-colors hover:border-ink"
            >
              {/* ================= ICON + ARROW ================= */}

              <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center border border-ink/15 bg-paper text-ink transition-colors group-hover:border-ink">
                  <Icon className="size-5" />
                </div>

                <ArrowRight className="size-4 text-stone transition-all duration-200 group-hover:translate-x-1 group-hover:text-rust" />
              </div>

              {/* ================= CONTENT ================= */}

              <div className="mt-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-ink">
                  {action.title}
                </h3>

                <p className="mt-1 text-sm leading-6 text-graphite">
                  {action.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
