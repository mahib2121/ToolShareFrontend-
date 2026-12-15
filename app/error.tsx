"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Hammer,
  RefreshCw,
  Share2,
} from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-paper px-6 py-12 text-ink">
      <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

      <div className="relative w-full max-w-lg text-center">
        {/* Branding */}
        <Link
          href="/"
          aria-label="ToolShare home"
          className="group mb-8 inline-flex items-center gap-3"
        >
          <span className="relative flex size-11 items-center justify-center overflow-hidden border-2 border-ink bg-ochre text-ink shadow-[3px_3px_0_#211F1C] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[4px_4px_0_#211F1C]">
            <Hammer className="relative z-10 size-5.5 -rotate-12 stroke-[2.5] transition-transform duration-300 group-hover:rotate-0" />

            <span className="absolute bottom-1 right-1 flex size-4 items-center justify-center rounded-full bg-ink text-paper transition-transform duration-300 group-hover:scale-110">
              <Share2 className="size-2.5 stroke-[2.5]" />
            </span>
          </span>

          <span className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-ink">
            ToolShare
          </span>
        </Link>

        <div className="border-2 border-ink bg-white px-6 py-10 sm:px-10">
        {/* Icon */}
        <div className="mx-auto flex size-14 items-center justify-center border border-[#B3261E]/40 bg-[#B3261E]/5">
          <AlertTriangle className="size-7 text-[#B3261E]" />
        </div>

        {/* Title */}
        <h1 className="mt-6 font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
          Something went wrong
        </h1>

        {/* Description */}
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-graphite">
          We ran into an unexpected problem while loading this page. Please try
          again or return to the ToolShare homepage.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
          >
            <RefreshCw className="size-4" />
            Try again
          </button>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 border-2 border-ink/25 bg-transparent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
