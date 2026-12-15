"use client";

import { useEffect, useState } from "react";
import {
  FolderTree,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";

import adminApi from "@/lib/adminAxios";

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
}

function StatCard({ title, value, icon }: StatCardProps) {
  return (
    <div className="border border-ink/15 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-stone">{title}</p>

          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold leading-none text-ink">
            {value}
          </p>

          <p className="mt-2 text-xs text-stone">Current platform total</p>
        </div>

        {/* ICON */}

        <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-ink">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function AdminStats() {
  const [stats, setStats] = useState({
    renters: 0,
    owners: 0,
    categories: 0,
    admins: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);

      // Check Admin Token
      console.log("ADMIN TOKEN:", localStorage.getItem("admin_access_token"));

      // =========================
      // RENTERS
      // =========================

      try {
        const response = await adminApi.get("/renter");

        console.log("Renters response:", response.data);

        setStats((previous) => ({
          ...previous,
          renters: Array.isArray(response.data) ? response.data.length : 0,
        }));
      } catch (error) {
        console.error("Failed to load renters:", error);
      }

      // =========================
      // OWNERS
      // =========================

      try {
        const response = await adminApi.get("/owner/listall");

        console.log("Owners response:", response.data);

        setStats((previous) => ({
          ...previous,
          owners: Array.isArray(response.data) ? response.data.length : 0,
        }));
      } catch (error) {
        console.error("Failed to load owners:", error);
      }

      // =========================
      // CATEGORIES
      // =========================

      try {
        const response = await adminApi.get("/admin/categories");

        console.log("Categories response:", response.data);

        setStats((previous) => ({
          ...previous,
          categories: Array.isArray(response.data) ? response.data.length : 0,
        }));
      } catch (error) {
        console.error("Failed to load categories:", error);
      }

      // =========================
      // ADMINS
      // =========================

      try {
        const response = await adminApi.get("/admin/listall");

        console.log("Admins response:", response.data);

        setStats((previous) => ({
          ...previous,
          admins: Array.isArray(response.data) ? response.data.length : 0,
        }));
      } catch (error) {
        console.error("Failed to load admins:", error);
      }

      setLoading(false);
    };

    loadStats();
  }, []);

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="flex items-start justify-between gap-4 border border-ink/15 bg-white p-5"
          >
            <div className="flex-1 space-y-3">
              <div className="h-4 w-24 animate-pulse bg-ink/10" />
              <div className="h-8 w-16 animate-pulse bg-ink/10" />
              <div className="h-3 w-32 animate-pulse bg-ink/10" />
            </div>

            <div className="size-10 shrink-0 animate-pulse bg-ink/10" />
          </div>
        ))}
      </div>
    );
  }

  // =========================
  // STAT CARDS
  // =========================

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        title="Total renters"
        value={stats.renters}
        icon={<Users className="size-5" />}
      />

      <StatCard
        title="Total owners"
        value={stats.owners}
        icon={<UserRound className="size-5" />}
      />

      <StatCard
        title="Total categories"
        value={stats.categories}
        icon={<FolderTree className="size-5" />}
      />

      <StatCard
        title="Total admins"
        value={stats.admins}
        icon={<ShieldCheck className="size-5" />}
      />
    </div>
  );
}
