"use client";

import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Package,
  Activity,
  Eye,
  EyeOff,
} from "lucide-react";

import RenterProtected from "../../../../components/authForm/RenterProtected";
import RenterSidebar from "../../../../components/dashboard/renter/RenterSidebar";
import RenterHeader from "../../../../components/dashboard/renter/RenterHeader";
import DashboardStats from "../../../../components/dashboard/renter/DashboardStats";
import RecentOrders, {
  type RenterOrder,
} from "../../../../components/dashboard/renter/RecentOrders";
import QuickActions from "../../../../components/dashboard/renter/QuickActions";

import api from "../../../../lib/axios";

// RENTER 
interface Renter {
  renterId: number;
  fullName: string;
  email: string;
  profileImage?: string;
}

// JWT 
interface RenterToken {
  sub: number;
  email: string;
  role: number;
  iat: number;
  exp: number;
}

// COMPONENT 
export default function RenterDashboard() {
  const [renter, setRenter] = useState<Renter | null>(null);
  const [orders, setOrders] = useState<RenterOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // RECENT ORDERS VISIBILITY 
  const [showRecentOrders, setShowRecentOrders] = useState(true);

  // LOAD DASHBOARD DATA 
  useEffect(() => {
    const savedVisibility = localStorage.getItem(
      "renter_recent_orders_visible",
    );

    if (savedVisibility === "false") {
      setShowRecentOrders(false);
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        // TOKEN 
        const token = localStorage.getItem("access_token");

        if (!token) {
          return;
        }

        //  DECODE TOKEN 
        const decoded = jwtDecode<RenterToken>(token);
        const renterId = decoded.sub;

        // GET RENTER PROFILE 
        const renterResponse = await api.get(`/renter/${renterId}`);

        // GET RENTER ORDERS 
        const ordersResponse = await api.get("/renter/orders");

        setRenter(renterResponse.data);
        setOrders(ordersResponse.data ?? []);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);

        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // ORDER COUNTS 

  const pendingOrders = orders.filter(
    (order) => order.status === "pending",
  ).length;

  const activeOrders = orders.filter(
    (order) => order.status === "active",
  ).length;

  const completedOrders = orders.filter(
    (order) => order.status === "completed",
  ).length;

  // HIDE / SHOW FUNCTION 

  const toggleRecentOrders = () => {
    const newValue = !showRecentOrders;

    setShowRecentOrders(newValue);

    localStorage.setItem("renter_recent_orders_visible", String(newValue));
  };

  return (
    <RenterProtected>
      <div className="min-h-screen bg-paper text-ink">
        {/* SIDEBAR */}

        <RenterSidebar />

        {/* MAIN AREA */}

        <div className="pt-[72px] lg:ml-[280px] lg:pt-0">
          {/* HEADER */}

          <RenterHeader renter={renter} />

          {/* PAGE CONTENT */}

          <main className="px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
            <div className="mx-auto max-w-[1280px]">
              {/* HERO */}

              <section className="relative mb-6 overflow-hidden border-2 border-ink bg-white">
                <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

                <div className="relative px-5 py-6 sm:px-7 sm:py-7 lg:px-8">
                  {/* HEADING */}

                  <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
                    Welcome back
                    {renter?.fullName ? `, ${renter.fullName}` : ""}
                  </h1>

                  {/* DESCRIPTION */}

                  <p className="mt-2 max-w-xl text-sm leading-7 text-graphite">
                    Find the tools you need, manage your rentals and keep track
                    of your orders from one place.
                  </p>
                </div>
              </section>

              {/* LOADING */}

              {loading && (
                <div className="space-y-5">
                  {/* STATISTICS SKELETON */}

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-[112px] animate-pulse bg-ink/10"
                      />
                    ))}
                  </div>

                  {/* RECENT ORDERS SKELETON */}

                  <div className="h-[350px] animate-pulse bg-ink/10" />
                </div>
              )}

              {/* ERROR */}

              {!loading && error && (
                <div className="border border-[#B3261E]/40 bg-[#B3261E]/5 px-4 py-3 text-sm font-medium text-[#B3261E]">
                  {error}
                </div>
              )}

              {/* DASHBOARD */}

              {!loading && !error && (
                <>
                  {/* STATISTICS */}

                  <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {/* TOTAL ORDERS */}

                    <div className="border border-ink/15 bg-white p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-stone">Total orders</p>

                          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-ink">
                            {orders.length}
                          </p>
                        </div>

                        <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-ink">
                          <Package className="size-5" />
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-stone">
                        All your rental orders
                      </p>
                    </div>

                    {/* PENDING */}

                    <div className="border border-ink/15 bg-white p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-stone">Pending</p>

                          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-ink">
                            {pendingOrders}
                          </p>
                        </div>

                        <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-ochre">
                          <Clock3 className="size-5" />
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-stone">
                        Waiting for approval
                      </p>
                    </div>

                    {/* ACTIVE */}

                    <div className="border border-ink/15 bg-white p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-stone">Active</p>

                          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-ink">
                            {activeOrders}
                          </p>
                        </div>

                        <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-sage">
                          <Activity className="size-5" />
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-stone">
                        Currently rented
                      </p>
                    </div>

                    {/* COMPLETED */}

                    <div className="border border-ink/15 bg-white p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-stone">Completed</p>

                          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-ink">
                            {completedOrders}
                          </p>
                        </div>

                        <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-rust">
                          <CheckCircle2 className="size-5" />
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-stone">
                        Successfully completed
                      </p>
                    </div>
                  </section>

                  {/* RECENT ORDERS */}

                  <section className="mt-5 border-2 border-ink bg-white">
                    {/* HEADER */}

                    <div className="flex flex-col gap-3 border-b border-ink/10 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="flex size-8 items-center justify-center border border-ink/15 bg-paper text-ink">
                            <Package className="size-4" />
                          </div>

                          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                            Recent orders
                          </h2>
                        </div>

                        <p className="mt-1.5 text-xs text-stone">
                          Your latest rental orders and their current status.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* VISIBILITY TOGGLE */}

                        <button
                          type="button"
                          onClick={toggleRecentOrders}
                          className="inline-flex items-center gap-1.5 border border-ink/15 px-3 py-1.5 text-xs font-semibold text-stone transition-colors hover:border-ink/40 hover:text-ink"
                        >
                          {showRecentOrders ? (
                            <>
                              <EyeOff className="size-3.5" />
                              Hide
                            </>
                          ) : (
                            <>
                              <Eye className="size-3.5" />
                              Show
                            </>
                          )}
                        </button>

                        {/* VIEW ALL */}

                        <a
                          href="/renter/orders"
                          className="group inline-flex w-fit items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rust transition-colors hover:bg-rust/10"
                        >
                          View all
                          <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </a>
                      </div>
                    </div>

                    {/* ORDERS CONTENT */}
                    {showRecentOrders ? (
                      <div className="p-3.5 sm:p-4">
                        <RecentOrders orders={orders} />
                      </div>
                    ) : (
                      /* HIDDEN STATE  */
                      <div className="m-3.5 flex min-h-[150px] items-center justify-center border border-dashed border-ink/20 bg-paper/40 px-5 py-10 sm:m-4">
                        <div className="text-center">
                          <div className="mx-auto flex size-10 items-center justify-center border border-ink/15 bg-white text-stone">
                            <EyeOff className="size-4" />
                          </div>

                          <p className="mt-3 font-[family-name:var(--font-display)] text-base font-bold text-ink">
                            Recent orders are hidden
                          </p>

                          <p className="mt-1 text-xs text-stone">
                            Click Show to display your recent orders.
                          </p>

                          <button
                            type="button"
                            onClick={() => {
                              setShowRecentOrders(true);

                              localStorage.setItem(
                                "renter_recent_orders_visible",
                                "true",
                              );
                            }}
                            className="mt-4 inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-4 py-2 text-xs font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
                          >
                            <Eye className="size-3.5" />
                            Show orders
                          </button>
                        </div>
                      </div>
                    )}
                  </section>


                  {/* BOTTOM NOTE */}

                  <p className="mt-5 text-center text-xs text-stone">
                    Your dashboard shows your rental orders and account
                    activity.
                  </p>
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </RenterProtected>
  );
}
