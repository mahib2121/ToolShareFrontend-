"use client";

import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import {
  Loader2,
  ClipboardList,
  ShieldCheck,
  UserRound,
  Mail,
  CircleCheck,
} from "lucide-react";
import { toast } from "sonner";

import OwnerProtected from "@/components/authForm/OwnerProtected";
import OwnerSidebar from "@/components/dashboard/owner/OwnerSidebar";
import OwnerHeader from "@/components/dashboard/owner/OwnerHeader";
import OwnerOrders from "@/components/dashboard/owner/OwnerOrders";

import api from "@/lib/axios";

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
  iat?: number;
  exp?: number;
}

//PAGE
export default function OwnerOrdersPage() {
  const [owner, setOwner] = useState<Owner | null>(null);
  const [loading, setLoading] = useState(true);

  // GET OWNER
  useEffect(() => {
    const fetchOwner = async () => {
      try {
        setLoading(true);

        // TOKEN
        const token = localStorage.getItem("access_token");

        if (!token) {
          toast.error("Please login first");
          return;
        }

        // DECODE TOKEN
        const decoded = jwtDecode<OwnerToken>(token);

        const email = decoded.email;

        if (!email) {
          toast.error("Owner email not found");
          return;
        }

        // GET OWNERS
        const { data: ownerData } = await api.get<Owner>("/owner/me");

        if (!ownerData) {
          toast.error("Owner information not found");
          return;
        }

        // SET OWNER
        setOwner({
          id: ownerData.id,
          name: ownerData.name,
          email: ownerData.email,
          phone: ownerData.phone,
          profile_image: ownerData.profile_image,
        });
      } catch (error) {
        console.error("Failed to load owner:", error);

        toast.error("Failed to load owner information");
      } finally {
        setLoading(false);
      }
    };

    fetchOwner();
  }, []);

  return (
    <OwnerProtected>
      <div className="min-h-screen bg-paper text-ink">
        {/* SIDEBAR */}
        <OwnerSidebar />

        {/* MAIN CONTENT */}
        <div className="pt-[68px] lg:ml-[280px] lg:pt-0">
          {/* HEADER */}
          <OwnerHeader owner={owner} />

          {/* PAGE CONTENT */}
          <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-[1280px]">
              {/* PAGE INTRO */}
              <section className="relative mb-6 overflow-hidden border-2 border-ink bg-white px-5 py-6 sm:px-7 sm:py-7">
                <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

                <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                  <div className="max-w-2xl">
                    <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
                      Rental requests
                    </h1>

                    <p className="mt-2 max-w-xl text-sm leading-7 text-graphite sm:text-base">
                      Review incoming rental requests and manage bookings for
                      the tools you have listed on ToolShare.
                    </p>
                  </div>

                  {/* ACCOUNT */}

                  <div className="flex shrink-0 items-center gap-3 border border-ink/15 bg-paper/60 px-4 py-3">
                    <div className="flex size-10 items-center justify-center border border-ink/15 bg-white text-ink">
                      <ShieldCheck className="size-4.5" />
                    </div>

                    <div>
                      <p className="text-xs text-stone">Account</p>

                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        Owner #{owner?.id ?? "—"}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* OWNER INFO */}
              {!loading && owner && (
                <section className="mb-6 grid gap-4 md:grid-cols-3">
                  {/* OWNER */}

                  <div className="border border-ink/15 bg-white p-5">
                    <div className="flex items-center gap-3.5">
                      <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-ink">
                        <UserRound className="size-4.5" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm text-stone">Owner</p>

                        <p className="mt-0.5 truncate text-sm font-semibold text-ink">
                          {owner.name}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* EMAIL */}

                  <div className="border border-ink/15 bg-white p-5">
                    <div className="flex items-center gap-3.5">
                      <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-ink">
                        <Mail className="size-4.5" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm text-stone">Email</p>

                        <p className="mt-0.5 truncate text-sm font-semibold text-ink">
                          {owner.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* WORKSPACE STATUS */}
                  <div className="border border-ink/15 bg-white p-5">
                    <div className="flex items-center gap-3.5">
                      <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-paper text-sage">
                        <CircleCheck className="size-4.5" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm text-stone">Workspace</p>

                        <p className="mt-0.5 truncate text-sm font-semibold text-sage">
                          Active
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* ORDERS */}
              <section>
                {/* LOADING */}
                {loading ? (
                  <div className="flex min-h-[360px] items-center justify-center border-2 border-ink bg-white">
                    <div className="flex flex-col items-center">
                      <div className="flex size-12 items-center justify-center border border-ink/15 bg-paper">
                        <Loader2 className="size-6 animate-spin text-rust" />
                      </div>

                      <p className="mt-4 text-sm font-semibold text-ink">
                        Loading your requests
                      </p>

                      <p className="mt-1 text-xs text-stone">
                        Please wait a moment...
                      </p>
                    </div>
                  </div>
                ) : owner ? (
                  /* ORDERS */
                  <div className="border-2 border-ink bg-white p-4 sm:p-5 lg:p-6">
                    <OwnerOrders ownerId={owner.id} />
                  </div>
                ) : (
                  /* OWNER NOT FOUND */
                  <div className="flex min-h-[360px] items-center justify-center border border-dashed border-ink/20 bg-paper/40 px-5 py-10">
                    <div className="max-w-sm text-center">
                      <div className="mx-auto flex size-12 items-center justify-center border border-ink/15 bg-white text-ink">
                        <ClipboardList className="size-5" />
                      </div>

                      <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                        Owner information not found
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-stone">
                        We could not load your owner information. Please log in
                        again and try once more.
                      </p>
                    </div>
                  </div>
                )}
              </section>

              {/* BOTTOM NOTE */}

              {!loading && owner && (
                <p className="mt-6 text-center text-xs text-stone">
                  Only requests related to your tools are shown here.
                </p>
              )}
            </div>
          </main>
        </div>
      </div>
    </OwnerProtected>
  );
}
