"use client";

import Link from "next/link";
import { ArrowLeft, Hammer, Home, Share2 } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-paper px-6 py-12 text-ink">
      <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

      <div className="relative w-full max-w-xl text-center">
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

        {/* Main Card */}
        <div className="border-2 border-ink bg-white px-6 py-12 sm:px-12 sm:py-14">
          {/* 404 */}
          <div className="font-[family-name:var(--font-display)] text-[96px] font-bold leading-none text-ink sm:text-[132px]">
            404
          </div>

          <div className="mx-auto mt-3 h-1.5 w-16 bg-rust" />

          {/* Heading */}
          <h1 className="mt-7 font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Page not found
          </h1>

          {/* Description */}
          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-graphite sm:text-base">
            Sorry, we couldn't find the page you're looking for. It may have
            been moved, deleted, or the URL might be incorrect.
          </p>

          {/* Buttons */}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            {/* Go Home */}
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-6 py-3.5 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
            >
              <Home className="size-4" />
              Go home
            </Link>

            {/* Go Back */}
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex items-center justify-center gap-2 border-2 border-ink/25 bg-transparent px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-ink"
            >
              <ArrowLeft className="size-4" />
              Go back
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
