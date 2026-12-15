import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  User,
  Wrench,
  Hammer,
  Share2,
} from "lucide-react";

const loginOptions = [
  {
    title: "Renter",
    description: "Find and borrow tools from people in your community.",
    href: "/renter",
    icon: User,
  },
  {
    title: "Tool Owner",
    description: "Manage your tools and share them with others.",
    href: "/owner",
    icon: Wrench,
  },
  {
    title: "Admin",
    description: "Manage the ToolShare platform and its users.",
    href: "/admin",
    icon: ShieldCheck,
  },
];

export default function LoginPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-paper px-5 py-10 text-ink sm:px-8 sm:py-14">
      <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

      <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-4xl items-center justify-center">
        <div className="w-full">
          {/* Logo (same markup as the navbar) */}
          <div className="mb-8 text-center">
            <Link
              href="/"
              aria-label="ToolShare home"
              className="group inline-flex items-center gap-3"
            >
              <span
                className="
                  relative
                  flex size-11
                  items-center justify-center
                  overflow-hidden
                  border-2 border-ink
                  bg-ochre
                  text-ink
                  shadow-[3px_3px_0_#211F1C]
                  transition-all
                  duration-200
                  group-hover:-translate-y-0.5
                  group-hover:shadow-[4px_4px_0_#211F1C]
                "
              >
                <Hammer
                  className="
                    relative z-10
                    size-5.5
                    -rotate-12
                    stroke-[2.5]
                    transition-transform
                    duration-300
                    group-hover:rotate-0
                  "
                />

                <span
                  className="
                    absolute
                    bottom-1
                    right-1
                    flex size-4
                    items-center justify-center
                    rounded-full
                    bg-ink
                    text-paper
                    transition-transform
                    duration-300
                    group-hover:scale-110
                  "
                >
                  <Share2 className="size-2.5 stroke-[2.5]" />
                </span>
              </span>

              <div className="text-left">
                <span className="block font-[family-name:var(--font-display)] text-[19px] font-bold leading-none text-ink">
                  ToolShare Platform
                </span>

                <span className="mt-1 block text-[10px] font-medium tracking-[0.14em] text-stone">
                  Rent · Share · Save
                </span>
              </div>
            </Link>
          </div>

          <div className="mb-10 text-center">
            <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-tight text-ink sm:text-5xl">
              Welcome back.
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-graphite sm:text-base">
              Select your account type to continue to your dashboard.
            </p>
          </div>

          {/* Panel */}
          <div className="border-2 border-ink bg-white p-5 sm:p-7">
            <div className="mb-6">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                Continue as
              </h2>

              <p className="mt-1 text-sm text-stone">
                Choose the account you want to sign in with.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {loginOptions.map((option) => {
                const Icon = option.icon;

                return (
                  <Link
                    key={option.title}
                    href={option.href}
                    className="group relative flex min-h-[220px] flex-col overflow-hidden border border-ink/15 bg-paper/50 p-5 transition-colors duration-200 hover:border-ink hover:bg-white sm:p-6"
                  >
                    {/* Top accent line */}
                    <div className="absolute left-0 top-0 h-1 w-0 bg-rust transition-all duration-300 group-hover:w-full" />

                    <div className="flex size-12 items-center justify-center border border-ink/15 bg-ochre/20 text-ink transition-colors duration-200 group-hover:bg-ochre">
                      <Icon className="size-5.5" strokeWidth={1.8} />
                    </div>

                    <div className="mt-7 flex-1">
                      <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                        {option.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-stone">
                        {option.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-4">
                      <span className="text-sm font-semibold text-stone transition-colors duration-200 group-hover:text-rust">
                        Continue
                      </span>

                      <span className="flex size-8 items-center justify-center border border-ink/15 bg-white text-ink/50 transition-colors duration-200 group-hover:border-rust group-hover:bg-rust group-hover:text-paper">
                        <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-7 border-t border-ink/10 pt-6 text-center">
              <p className="text-sm text-stone">
                Don't have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-rust transition-colors hover:text-ink"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>

          {/* Back */}
          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-sm font-medium text-stone transition-colors hover:text-ink"
            >
              ← Back to ToolShare
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
