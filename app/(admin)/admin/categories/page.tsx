"use client";

import { useState } from "react";
import AdminProtected from "@/components/authForm/AdminProtected";
import AdminSidebar from "@/components/dashboard/admin/AdminSidebar";
import AdminHeader from "@/components/dashboard/admin/AdminHeader";
import AdminCategoriesTable from "@/components/dashboard/admin/AdminCategoriesTable";

export default function AdminCategoriesPage() {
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
              {/* PAGE HERO */}
              <section className="relative mb-6 overflow-hidden border-2 border-ink bg-white">
                <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

                <div className="relative px-5 py-7 sm:px-8 sm:py-8">
                  <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
                    Categories
                  </h1>

                  <p className="mt-3 max-w-xl text-sm leading-7 text-graphite sm:text-base">
                    Create, update, and manage the categories used for tool
                    listings across the ToolShare platform.
                  </p>
                </div>
              </section>

              {/* TABLE */}
              <section>
                <AdminCategoriesTable />
              </section>
            </div>
          </main>
        </div>
      </div>
    </AdminProtected>
  );
}
