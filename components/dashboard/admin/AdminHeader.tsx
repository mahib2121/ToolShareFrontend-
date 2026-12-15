"use client";

import { ChevronDown, Menu } from "lucide-react";
import { useEffect, useState } from "react";

interface AdminUser {
  id: number;
  full_name: string;
  email: string;
  role: number;
}

interface AdminHeaderProps {
  onMenuClick?: () => void;
}

export default function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);

  useEffect(() => {
    const storedAdmin = localStorage.getItem("admin_user");

    if (storedAdmin) {
      try {
        setAdmin(JSON.parse(storedAdmin));
      } catch {
        setAdmin(null);
      }
    }
  }, []);

  const initials =
    admin?.full_name
      ?.split(" ")
      .map((name) => name[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "AD";

  return (
    <header className="sticky top-0 z-30 flex h-[78px] items-center justify-between border-b border-ink/10 bg-paper/95 px-4 shadow-[0_4px_14px_rgba(33,31,28,0.14)] backdrop-blur-xl sm:px-6 lg:px-8">
      {/* LEFT SIDE */}

      <div className="flex min-w-0 items-center gap-3">
        {/* MOBILE MENU */}

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open admin menu"
          className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-white text-ink transition-colors duration-150 hover:border-ink lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        {/* HEADER TEXT */}

        <div className="min-w-0">
          <h1 className="truncate font-[family-name:var(--font-display)] text-lg font-bold leading-tight text-ink sm:text-xl">
            Admin workspace
          </h1>

          <p className="mt-0.5 hidden truncate text-xs leading-tight text-stone sm:block">
            Manage the ToolShare platform
          </p>
        </div>
      </div>

      {/* RIGHT SIDE */}

      <div className="ml-3 flex items-center gap-3 sm:gap-4">
        {/* ADMIN PROFILE */}

        <div className="flex items-center gap-2.5 border border-ink/15 bg-white px-2.5 py-1.5 sm:px-3">
          {/* AVATAR */}

          <div className="relative shrink-0">
            <div className="flex size-9 items-center justify-center border-2 border-ink bg-ochre/30 text-xs font-bold text-ink">
              {initials}
            </div>

            {/* ONLINE DOT */}

            <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-sage" />
          </div>

          {/* ADMIN INFO */}

          <div className="hidden min-w-0 sm:block">
            <div className="flex items-center gap-1.5">
              <p className="max-w-[180px] truncate text-sm font-semibold leading-tight text-ink">
                {admin?.full_name || "Admin"}
              </p>

              <ChevronDown className="size-3.5 shrink-0 text-stone" />
            </div>

            <p
              className="mt-0.5 max-w-[210px] truncate text-xs leading-tight text-stone"
              title={admin?.email || "Admin account"}
            >
              {admin?.email || "Admin account"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
