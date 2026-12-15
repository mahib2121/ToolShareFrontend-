import { Hammer, Share2 } from "lucide-react";

export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-6 text-ink">
      <div className="flex flex-col items-center">
        {/* Logo */}
        <span className="relative flex size-16 items-center justify-center overflow-hidden border-2 border-ink bg-ochre text-ink shadow-[3px_3px_0_#211F1C]">
          <Hammer className="relative z-10 size-8 -rotate-12 stroke-[2.5]" />

          <span className="absolute bottom-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-ink text-paper">
            <Share2 className="size-3 stroke-[2.5]" />
          </span>
        </span>

        {/* Brand */}
        <p className="mt-6 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-ink">
          ToolShare
        </p>

        {/* Loading indicator */}
        <div className="mt-5 flex items-center gap-2" aria-hidden="true">
          <span className="size-1.5 animate-pulse bg-ink" />

          <span className="size-1.5 animate-pulse bg-ink [animation-delay:150ms]" />

          <span className="size-1.5 animate-pulse bg-ink [animation-delay:300ms]" />
        </div>

        {/* Loading Text */}
        <p className="mt-3 text-sm font-medium text-stone">
          Loading ToolShare...
        </p>
      </div>
    </main>
  );
}
