"use client";

import Link from "next/link";

interface RenterHeaderProps {
  renter?: {
    fullName?: string;
    email?: string;
    profileImage?: string;
  } | null;
}

export default function RenterHeader({ renter }: RenterHeaderProps) {
  const name = renter?.fullName || "Renter";
  const email = renter?.email || "";

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/95 backdrop-blur-xl">
      <div className="flex min-h-[82px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* LEFT SIDE */}

        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          {/* PAGE HEADING */}

          <div className="min-w-0">
            <h1 className="truncate font-[family-name:var(--font-display)] text-lg font-bold text-ink sm:text-xl">
              Manage your ToolShare account
            </h1>

            <p className="mt-1 hidden text-xs text-stone sm:block">
              Browse tools, manage rentals and keep your profile up to date.
            </p>
          </div>
        </div>

        {/* RIGHT SIDE */}

        <Link
          href="/renter/profile"
          className="ml-3 hidden min-w-0 border border-ink/15 bg-white px-4 py-2.5 transition-colors hover:border-ink/40 sm:block"
        >
          <p className="max-w-[180px] truncate text-sm font-semibold leading-tight text-ink">
            {name}
          </p>

          <p
            className="mt-1 max-w-[210px] truncate text-xs leading-tight text-stone"
            title={email}
          >
            {email}
          </p>
        </Link>
      </div>
    </header>
  );
}
