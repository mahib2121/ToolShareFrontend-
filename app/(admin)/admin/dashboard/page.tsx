"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  FolderTree,
  UserRound,
  Users,
  ShieldCheck,
} from "lucide-react";

import AdminProtected from "@/components/authForm/AdminProtected";
import AdminSidebar from "@/components/dashboard/admin/AdminSidebar";
import AdminHeader from "@/components/dashboard/admin/AdminHeader";
import AdminStats from "@/components/dashboard/admin/AdminStats";

export default function AdminDashboardPage() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <AdminProtected>
      <div className="min-h-screen bg-paper text-ink">
        {/* SIDEBAR */}
        <AdminSidebar
          mobileOpen={mobileSidebarOpen}
          onClose={() => setMobileSidebarOpen(false)}
        />

        {/* MAIN AREA */}
        <div className="lg:ml-[280px]">
          {/* HEADER */}
          <AdminHeader onMenuClick={() => setMobileSidebarOpen(true)} />

          {/* PAGE CONTENT */}
          <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-[1280px]">
              {/* HERO */}
              <section className="relative mb-6 overflow-hidden border-2 border-ink bg-white">
                <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

                <div className="relative px-5 py-7 sm:px-8 sm:py-8">
                  <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
                    Welcome back, Admin
                  </h1>

                  <p className="mt-3 max-w-xl text-sm leading-7 text-graphite sm:text-base">
                    Manage ToolShare users, owners, categories, and platform
                    administration from one organized workspace.
                  </p>
                </div>
              </section>

              {/* STATS */}
              <section className="mb-6">
                <AdminStats />
              </section>

              {/* QUICK ACTIONS */}
              <section className="border border-ink/15 bg-white">
                {/* SECTION HEADER */}
                <div className="flex items-center gap-3 border-b border-ink/10 px-5 py-4">
                  <div className="flex size-9 items-center justify-center border border-ink/15 bg-paper text-ink">
                    <ShieldCheck className="size-4" />
                  </div>

                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                      Quick actions
                    </h2>

                    <p className="text-sm text-stone">
                      Jump to the main management areas.
                    </p>
                  </div>
                </div>

                {/* ACTION CARDS */}
                <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-3">
                  {/* RENTERS */}
                  <Link
                    href="/admin/renters"
                    className="group flex flex-col border border-ink/15 bg-white p-5 transition-colors duration-150 hover:border-ink"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex size-10 items-center justify-center border border-ink/15 bg-paper text-ink">
                        <Users className="size-4.5" />
                      </div>

                      <ArrowUpRight className="size-4 text-stone transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rust" />
                    </div>

                    <h3 className="mt-5 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                      Manage renters
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-stone">
                      View and manage all registered renters.
                    </p>
                  </Link>

                  {/* OWNERS */}
                  <Link
                    href="/admin/owners"
                    className="group flex flex-col border border-ink/15 bg-white p-5 transition-colors duration-150 hover:border-ink"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex size-10 items-center justify-center border border-ink/15 bg-paper text-ink">
                        <UserRound className="size-4.5" />
                      </div>

                      <ArrowUpRight className="size-4 text-stone transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rust" />
                    </div>

                    <h3 className="mt-5 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                      Manage owners
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-stone">
                      View and manage all registered tool owners.
                    </p>
                  </Link>

                  {/* CATEGORIES */}
                  <Link
                    href="/admin/categories"
                    className="group flex flex-col border border-ink/15 bg-white p-5 transition-colors duration-150 hover:border-ink"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex size-10 items-center justify-center border border-ink/15 bg-paper text-ink">
                        <FolderTree className="size-4.5" />
                      </div>

                      <ArrowUpRight className="size-4 text-stone transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rust" />
                    </div>

                    <h3 className="mt-5 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                      Manage categories
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-stone">
                      Create and manage tool categories.
                    </p>
                  </Link>
                </div>
              </section>
            </div>
          </main>
        </div>
      </div>
    </AdminProtected>
  );
}
