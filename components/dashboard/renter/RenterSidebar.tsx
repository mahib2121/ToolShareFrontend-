"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronRight,
  ClipboardList,
  FolderOpen,
  Hammer,
  LayoutDashboard,
  LogOut,
  Menu,
  Share2,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function RenterSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    {
      label: "Dashboard",
      href: "/renter/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Orders",
      href: "/renter/orders",
      icon: ClipboardList,
    },
    {
      label: "Profile",
      href: "/renter/profile",
      icon: UserRound,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("login_success");

    toast.success("Logged out successfully.");

    router.push("/renter");
  };

  return (
    <>
      {/* ========================================================= */}
      {/* MOBILE HEADER */}
      {/* ========================================================= */}

      <div className="fixed left-0 right-0 top-0 z-40 flex h-[68px] items-center justify-between border-b border-ink/10 bg-paper/95 px-4 shadow-[0_4px_14px_rgba(33,31,28,0.14)] lg:hidden">
        {/* Mobile Brand */}

        <Link
          href="/renter/dashboard"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-3"
        >
          <span className="relative flex size-10 items-center justify-center overflow-hidden border-2 border-ink bg-ochre text-ink shadow-[3px_3px_0_#211F1C] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[4px_4px_0_#211F1C]">
            <Hammer className="relative z-10 size-5 -rotate-12 stroke-[2.5] transition-transform duration-300 group-hover:rotate-0" />

            <span className="absolute bottom-1 right-1 flex size-3.5 items-center justify-center rounded-full bg-ink text-paper transition-transform duration-300 group-hover:scale-110">
              <Share2 className="size-2 stroke-[2.5]" />
            </span>
          </span>

          <div>
            <p className="font-[family-name:var(--font-display)] text-[17px] font-bold leading-none text-ink">
              ToolShare
            </p>

            <p className="mt-1 text-[11px] font-medium text-stone">
              Renter workspace
            </p>
          </div>
        </Link>

        {/* Mobile Menu Button */}

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open renter menu"
          className="flex size-10 items-center justify-center border-2 border-ink bg-paper text-ink transition-colors hover:bg-white"
        >
          <Menu className="size-5" />
        </button>
      </div>

      {/* ========================================================= */}
      {/* MOBILE OVERLAY */}
      {/* ========================================================= */}

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-[60] bg-ink/40 lg:hidden"
        />
      )}

      {/* ========================================================= */}
      {/* MOBILE SIDEBAR */}
      {/* ========================================================= */}

      <aside
        className={`fixed left-0 top-0 z-[70] flex h-screen w-[285px] flex-col border-r-2 border-ink bg-paper transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* MOBILE SIDEBAR HEADER */}

        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-ink/10 px-5">
          <Link
            href="/renter/dashboard"
            onClick={() => setMobileOpen(false)}
            className="group flex items-center gap-3"
          >
            <span className="relative flex size-10 items-center justify-center overflow-hidden border-2 border-ink bg-ochre text-ink shadow-[3px_3px_0_#211F1C] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[4px_4px_0_#211F1C]">
              <Hammer className="relative z-10 size-5 -rotate-12 stroke-[2.5] transition-transform duration-300 group-hover:rotate-0" />

              <span className="absolute bottom-1 right-1 flex size-3.5 items-center justify-center rounded-full bg-ink text-paper transition-transform duration-300 group-hover:scale-110">
                <Share2 className="size-2 stroke-[2.5]" />
              </span>
            </span>

            <div>
              <p className="font-[family-name:var(--font-display)] text-[18px] font-bold leading-none text-ink">
                ToolShare
              </p>

              <p className="mt-1 text-[11px] font-medium text-stone">
                Renter workspace
              </p>
            </div>
          </Link>

          {/* CLOSE BUTTON */}

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close renter menu"
            className="flex size-9 items-center justify-center border border-ink/15 bg-white text-stone transition-colors hover:border-ink hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* ========================================================= */}
        {/* MOBILE NAVIGATION */}
        {/* ========================================================= */}

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold text-stone">
            Workspace
          </p>

          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`group relative flex items-center gap-3 px-3 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-ochre/25 text-ink"
                      : "text-stone hover:bg-ink/5 hover:text-ink"
                  }`}
                >
                  {/* ACTIVE INDICATOR */}

                  {isActive && (
                    <span className="absolute inset-y-0 left-0 w-1 bg-rust" />
                  )}

                  {/* ICON */}

                  <span
                    className={`flex size-9 shrink-0 items-center justify-center border bg-white transition-colors ${
                      isActive
                        ? "border-ink text-ink"
                        : "border-ink/15 text-stone group-hover:text-ink"
                    }`}
                  >
                    <Icon className="size-[17px]" />
                  </span>

                  <span>{item.label}</span>

                  {/* ACTIVE ARROW */}

                  {isActive && (
                    <ChevronRight className="ml-auto size-4 text-rust" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* ========================================================= */}
        {/* MOBILE BOTTOM */}
        {/* ========================================================= */}

        <div className="shrink-0 border-t border-ink/10 p-4">
          {/* WORKSPACE CARD */}

          <div className="mb-3 border border-ink/15 bg-white p-4">
            <div className="mb-3 flex size-8 items-center justify-center border border-ink/15 bg-paper">
              <FolderOpen className="size-4 text-ink" />
            </div>

            <p className="text-sm font-semibold text-ink">Renter workspace</p>

            <p className="mt-1 text-xs leading-5 text-stone">
              Browse tools, manage your orders and update your profile.
            </p>
          </div>

          {/* LOGOUT */}

          <button
            type="button"
            onClick={handleLogout}
            className="group flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm font-semibold text-rust transition-colors hover:bg-rust/10"
          >
            <span className="flex size-9 shrink-0 items-center justify-center border border-rust/30 bg-white text-rust">
              <LogOut className="size-[17px]" />
            </span>

            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ========================================================= */}
      {/* DESKTOP SIDEBAR */}
      {/* ========================================================= */}

      <aside className="fixed left-0 top-0 z-50 hidden h-screen w-[280px] border-r-2 border-ink bg-paper lg:flex lg:flex-col">
        {/* LOGO */}

        <div className="flex h-[88px] shrink-0 items-center border-b border-ink/10 px-6">
          <Link
            href="/renter/dashboard"
            aria-label="ToolShare renter dashboard"
            className="group flex shrink-0 items-center gap-3"
          >
            <span className="relative flex size-11 items-center justify-center overflow-hidden border-2 border-ink bg-ochre text-ink shadow-[3px_3px_0_#211F1C] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[4px_4px_0_#211F1C]">
              <Hammer className="relative z-10 size-5.5 -rotate-12 stroke-[2.5] transition-transform duration-300 group-hover:rotate-0" />

              <span className="absolute bottom-1 right-1 flex size-4 items-center justify-center rounded-full bg-ink text-paper transition-transform duration-300 group-hover:scale-110">
                <Share2 className="size-2.5 stroke-[2.5]" />
              </span>
            </span>

            {/* BRAND */}

            <div>
              <span className="block font-[family-name:var(--font-display)] text-[19px] font-bold leading-none text-ink">
                ToolShare Platform
              </span>

              <span className="mt-1 block text-[11px] font-medium text-stone">
                Renter workspace
              </span>
            </div>
          </Link>
        </div>

        {/* ========================================================= */}
        {/* DESKTOP NAVIGATION */}
        {/* ========================================================= */}

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold text-stone">
            Workspace
          </p>

          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex items-center gap-3 px-3 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-ochre/25 text-ink"
                      : "text-stone hover:bg-ink/5 hover:text-ink"
                  }`}
                >
                  {/* ACTIVE INDICATOR */}

                  {isActive && (
                    <span className="absolute inset-y-0 left-0 w-1 bg-rust" />
                  )}

                  {/* ICON */}

                  <span
                    className={`flex size-9 shrink-0 items-center justify-center border bg-white transition-colors ${
                      isActive
                        ? "border-ink text-ink"
                        : "border-ink/15 text-stone group-hover:text-ink"
                    }`}
                  >
                    <Icon className="size-[17px]" />
                  </span>

                  <span>{item.label}</span>

                  {/* ACTIVE ARROW */}

                  {isActive && (
                    <ChevronRight className="ml-auto size-4 text-rust" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* ========================================================= */}
        {/* DESKTOP BOTTOM */}
        {/* ========================================================= */}

        <div className="shrink-0 border-t border-ink/10 p-4">
          {/* WORKSPACE CARD */}

          <div className="mb-3 border border-ink/15 bg-white p-4">
            <div className="mb-3 flex size-8 items-center justify-center border border-ink/15 bg-paper">
              <FolderOpen className="size-4 text-ink" />
            </div>

            <p className="text-sm font-semibold text-ink">Renter workspace</p>

            <p className="mt-1 text-xs leading-5 text-stone">
              Browse tools, manage your orders and update your profile.
            </p>
          </div>

          {/* LOGOUT */}

          <button
            type="button"
            onClick={handleLogout}
            className="group flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm font-semibold text-rust transition-colors hover:bg-rust/10"
          >
            <span className="flex size-9 shrink-0 items-center justify-center border border-rust/30 bg-white text-rust">
              <LogOut className="size-[17px]" />
            </span>

            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
