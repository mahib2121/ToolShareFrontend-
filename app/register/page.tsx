import Link from "next/link";
import {
  ArrowRight,
  User,
  Wrench,
  Hammer,
  Share2,
} from "lucide-react";

const registerOptions = [
  {
    title: "Renter",
    description: "Find and borrow tools from people in your community.",
    href: "/renter/registration",
    icon: User,
  },
  {
    title: "Tool Owner",
    description: "Earn money by listing and sharing your tools.",
    href: "/owner/registration",
    icon: Wrench,
  },
];

export default function RegisterPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-paper px-5 py-10 text-ink sm:px-8 sm:py-14">
      <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

      <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-3xl items-center justify-center">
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
              Create your account.
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-graphite sm:text-base">
              Choose how you want to use ToolShare and get started in just a few steps.
            </p>
          </div>

          {/* Panel */}
          <div className="border-2 border-ink bg-white p-5 sm:p-7">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                  Choose your role
                </h2>

                <p className="mt-1 text-sm text-stone">
                  Select an account type to continue.
                </p>
              </div>

              <span className="hidden border border-ink/15 bg-paper px-2.5 py-1 text-xs font-semibold text-stone sm:block">
                Step 1 of 2
              </span>
            </div>

            <div className="space-y-4">
              {registerOptions.map((option) => {
                const Icon = option.icon;

                return (
                  <Link
                    key={option.title}
                    href={option.href}
                    className="group relative flex items-center gap-4 overflow-hidden border border-ink/15 bg-paper/50 p-5 transition-colors duration-200 hover:border-ink hover:bg-white sm:p-6"
                  >
                    {/* Left accent line */}
                    <div className="absolute left-0 top-0 h-full w-1 origin-top scale-y-0 bg-rust transition-transform duration-300 group-hover:scale-y-100" />

                    <div className="flex size-14 shrink-0 items-center justify-center border border-ink/15 bg-ochre/20 text-ink transition-colors duration-200 group-hover:bg-ochre">
                      <Icon className="size-6" strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                          {option.title}
                        </h3>

                        {option.title === "Tool Owner" && (
                          <span className="border border-rust/40 bg-rust/10 px-2 py-0.5 text-xs font-semibold text-rust">
                            Earn
                          </span>
                        )}
                      </div>

                      <p className="mt-1 max-w-md text-sm leading-6 text-stone">
                        {option.description}
                      </p>
                    </div>

                    <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-white text-ink/50 transition-colors duration-200 group-hover:border-rust group-hover:bg-rust group-hover:text-paper">
                      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-7 border-t border-ink/10 pt-6 text-center">
              <p className="text-sm text-stone">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-rust transition-colors hover:text-ink"
                >
                  Log in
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
