"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { jwtDecode } from "jwt-decode";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Hammer,
  MapPin,
  Package,
  Plus,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import OwnerProtected from "@/components/authForm/OwnerProtected";
import OwnerSidebar from "@/components/dashboard/owner/OwnerSidebar";
import OwnerHeader from "@/components/dashboard/owner/OwnerHeader";
import api from "@/lib/axios";
import { imageUrl } from "@/lib/utils";

// OWNER 

interface Owner {
  id: number;
  name: string;
  email: string;
  phone?: string;
  profile_image?: string;
}

// JWT 

interface OwnerToken {
  email?: string;
  password?: string;
  iat?: number;
  exp?: number;
}

// TOOL 

interface Tool {
  id: number;
  tool_name: string;
  description: string;
  brand: string;
  condition: string;
  rental_price_per_day: number;
  location: string;
  status: string;
  tool_image?: string;
}

// COMPONENT

export default function OwnerDashboard() {
  const [owner, setOwner] = useState<Owner | null>(null);
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // LOAD DASHBOARD 

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        // LOGIN MESSAGE 

        const loginSuccess = localStorage.getItem("login_success");

        if (loginSuccess === "true") {
          toast.success("Login successful! Welcome to ToolShare Platform 🎉");

          localStorage.removeItem("login_success");
        }

        // GET TOKEN

        const token = localStorage.getItem("access_token");

        if (!token) {
          setError("Please login first.");
          return;
        }

        // DECODE TOKEN 
        const decoded = jwtDecode<OwnerToken>(token);

        const email = decoded.email;

        if (!email) {
          setError("Owner email not found. Please login again.");
          return;
        }

        // GET ALL OWNERS 
        const { data: ownerData } = await api.get<Owner>("/owner/me");

        if (!ownerData) {
          setError("Owner information not found.");
          return;
        }

        //SET OWNER 

        setOwner(ownerData);

        // SAVE OWNER FOR HEADER

        localStorage.setItem("owner_data", JSON.stringify(ownerData));

        // GET OWNER TOOLS 

        const toolsResponse = await api.get<Tool[]>(
          `/owner/tools/${ownerData.id}`,
        );

        setTools(toolsResponse.data || []);
      } catch (error) {
        console.error("Dashboard error:", error);

        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  // TOOL COUNTS 

  const pendingTools = tools.filter((tool) => tool.status === "pending").length;

  const approvedTools = tools.filter(
    (tool) => tool.status === "approved",
  ).length;

  const rejectedTools = tools.filter(
    (tool) => tool.status === "rejected",
  ).length;

  // STATUS TEXT

  const getStatusText = (status: string) => {
    if (status === "approved") {
      return "Approved";
    }

    if (status === "rejected") {
      return "Rejected";
    }

    return "Pending";
  };

  // STATUS STYLE 

  const getStatusStyle = (status: string) => {
    if (status === "approved") {
      return "border-sage/40 bg-sage/10 text-sage";
    }

    if (status === "rejected") {
      return "border-rust/40 bg-rust/10 text-rust";
    }

    return "border-ochre/50 bg-ochre/20 text-ink";
  };

  // STATUS ICON

  const getStatusIcon = (status: string) => {
    if (status === "approved") {
      return <CheckCircle2 className="size-3.5" />;
    }

    if (status === "rejected") {
      return <XCircle className="size-3.5" />;
    }

    return <Clock3 className="size-3.5" />;
  };

  // RETURN 

  return (
    <OwnerProtected>
      <div className="min-h-screen bg-paper text-ink">
        {/* SIDEBAR */}
        <OwnerSidebar />

        {/* MAIN AREA */}
        <div className="pt-[68px] lg:ml-[280px] lg:pt-0">
          {/* HEADER */}
          <OwnerHeader owner={owner} />

          {/* PAGE CONTENT */}
          <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-[1280px]">
              {/* PAGE INTRO */}

              <section className="relative mb-6 overflow-hidden border-2 border-ink bg-white px-5 py-6 sm:px-7 sm:py-7">
                <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

                <div className="relative">
                  <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
                    Welcome back
                    {owner?.name ? `, ${owner.name}` : ""}
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-7 text-graphite sm:text-base">
                    Manage your tools, track approval status and keep your
                    ToolShare rentals organized from one place.
                  </p>
                </div>
              </section>

              {/* LOADING */}
              {loading && (
                <div className="space-y-5">
                  {/* Statistics Skeleton */}

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-[124px] animate-pulse bg-ink/10"
                      />
                    ))}
                  </div>

                  {/* Tools Skeleton */}
                  <div className="h-[350px] animate-pulse bg-ink/10" />
                </div>
              )}

              {/* ERROR */}
              {!loading && error && (
                <div className="border border-[#B3261E]/40 bg-[#B3261E]/5 px-4 py-3 text-sm font-medium text-[#B3261E]">
                  {error}
                </div>
              )}

              {/* DASHBOARD CONTENT */}
              {!loading && !error && (
                <>
                  {/* STATISTICS */}
                  <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="border border-ink/15 bg-white p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-stone">Total tools</p>

                          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-ink">
                            {tools.length}
                          </p>
                        </div>

                        <div className="flex size-10 items-center justify-center border border-ink/15 bg-paper text-ink">
                          <Hammer className="size-4.5" />
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-stone">All listed tools</p>
                    </div>

                    <div className="border border-ink/15 bg-white p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-stone">Pending</p>

                          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-ink">
                            {pendingTools}
                          </p>
                        </div>

                        <div className="flex size-10 items-center justify-center border border-ink/15 bg-paper text-ochre">
                          <Clock3 className="size-4.5" />
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-stone">Waiting for review</p>
                    </div>

                    <div className="border border-ink/15 bg-white p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-stone">Approved</p>

                          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-ink">
                            {approvedTools}
                          </p>
                        </div>

                        <div className="flex size-10 items-center justify-center border border-ink/15 bg-paper text-sage">
                          <CheckCircle2 className="size-4.5" />
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-stone">Available for rental</p>
                    </div>

                    <div className="border border-ink/15 bg-white p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-stone">Rejected</p>

                          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-ink">
                            {rejectedTools}
                          </p>
                        </div>

                        <div className="flex size-10 items-center justify-center border border-ink/15 bg-paper text-rust">
                          <XCircle className="size-4.5" />
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-stone">Requires attention</p>
                    </div>
                  </section>

                  {/* RECENT TOOLS */}
                  <section className="mt-6 border-2 border-ink bg-white">
                    {/* HEADER */}

                    <div className="flex flex-col gap-3 border-b border-ink/10 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                      <div>
                        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                          Recent tools
                        </h2>

                        <p className="mt-1 text-sm text-stone">
                          Your latest tools and their current status.
                        </p>
                      </div>

                      <Link
                        href="/owner/mytools"
                        className="group inline-flex w-fit items-center gap-1 text-sm font-semibold text-rust transition-colors hover:text-ink"
                      >
                        View all
                        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>

                    {/* TOOL CONTENT */}

                    <div className="p-4 sm:p-5">
                      {tools.length === 0 ? (
                        /* EMPTY */

                        <div className="flex flex-col items-center justify-center border border-dashed border-ink/20 bg-paper/40 px-5 py-10 text-center">
                          <div className="flex size-12 items-center justify-center border border-ink/15 bg-white text-ink">
                            <Hammer className="size-5" />
                          </div>

                          <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                            No tools yet
                          </h3>

                          <p className="mt-1.5 max-w-sm text-sm leading-6 text-stone">
                            You haven&apos;t added any tools. Add your first
                            tool to start renting through ToolShare.
                          </p>

                          <Link
                            href="/owner/mytools"
                            className="mt-5 inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
                          >
                            <Plus className="size-4" />
                            Add tool
                          </Link>
                        </div>
                      ) : (
                        /* TOOL LIST */

                        <div className="space-y-2.5">
                          {tools.slice(0, 5).map((tool) => (
                            <div
                              key={tool.id}
                              className="group flex flex-col gap-3 border border-ink/12 bg-paper/50 p-3 transition-colors hover:border-ink/30 sm:flex-row sm:items-center sm:justify-between"
                            >
                              {/* TOOL INFORMATION */}

                              <div className="flex min-w-0 items-center gap-3">
                                {/* IMAGE */}

                                <div className="h-[62px] w-[82px] shrink-0 overflow-hidden border border-ink/15 bg-paper">
                                  {tool.tool_image ? (
                                    <img
                                      src={
                                        imageUrl(tool.tool_image)
                                      }
                                      alt={tool.tool_name}
                                      className="block h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-stone">
                                      <Hammer className="size-5" />
                                    </div>
                                  )}
                                </div>

                                {/* DETAILS */}

                                <div className="min-w-0">
                                  <h3 className="truncate text-sm font-semibold text-ink">
                                    {tool.tool_name}
                                  </h3>

                                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone">
                                    <span className="font-medium">
                                      {tool.brand}
                                    </span>

                                    <span className="hidden size-1 rounded-full bg-ink/25 sm:block" />

                                    <span>{tool.condition}</span>

                                    <span className="hidden size-1 rounded-full bg-ink/25 sm:block" />

                                    <span className="font-semibold text-rust">
                                      ৳{tool.rental_price_per_day}/day
                                    </span>

                                    <span className="flex items-center gap-1">
                                      <MapPin className="size-3" />
                                      {tool.location}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* STATUS */}

                              <div
                                className={`inline-flex w-fit shrink-0 items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                                  tool.status,
                                )}`}
                              >
                                {getStatusIcon(tool.status)}
                                {getStatusText(tool.status)}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>

                  {/* QUICK ACTIONS */}
                  <section className="mt-6 grid gap-4 md:grid-cols-2">
                    {/* MANAGE TOOLS */}

                    <Link
                      href="/owner/mytools"
                      className="group flex items-center justify-between gap-3 border border-ink/15 bg-white p-5 transition-colors hover:border-ink"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-ink">
                          <Hammer className="size-4.5" />
                        </div>

                        <div>
                          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                            Manage my tools
                          </h3>

                          <p className="mt-0.5 text-sm text-stone">
                            Add, update and manage your tools.
                          </p>
                        </div>
                      </div>

                      <ArrowUpRight className="size-5 shrink-0 text-stone transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rust" />
                    </Link>

                    {/* MANAGE ORDERS */}

                    <Link
                      href="/owner/orders"
                      className="group flex items-center justify-between gap-3 border border-ink/15 bg-white p-5 transition-colors hover:border-ink"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-ink">
                          <Package className="size-4.5" />
                        </div>

                        <div>
                          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                            Manage orders
                          </h3>

                          <p className="mt-0.5 text-sm text-stone">
                            Review and manage rental requests.
                          </p>
                        </div>
                      </div>

                      <ArrowUpRight className="size-5 shrink-0 text-stone transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rust" />
                    </Link>
                  </section>

                  {/* BOTTOM NOTE */}
                  <p className="mt-6 text-center text-xs text-stone">
                    Your dashboard shows only tools belonging to your owner
                    account.
                  </p>
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </OwnerProtected>
  );
}
