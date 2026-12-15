"use client";

import { useEffect, useState } from "react";
import { Loader2, Mail, Phone, User, Users } from "lucide-react";
import adminApi from "@/lib/adminAxios";
import { imageUrl } from "@/lib/utils";

interface Renter {
  renterId: number;
  fullName: string;
  email: string;
  phone?: string | null;
  profileImage?: string | null;
  nidNumber?: string | null;
  role: number;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// PROFILE IMAGE URL
// ==========================================

function getRenterImage(image?: string | null) {
  return imageUrl(image, "");
}

export default function RentersTable() {
  const [renters, setRenters] = useState<Renter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRenters = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await adminApi.get("/renter");

        setRenters(Array.isArray(response.data) ? response.data : []);
      } catch (error: any) {
        console.error("Failed to fetch renters:", error);

        setError(error?.response?.data?.message || "Failed to load renters.");
      } finally {
        setLoading(false);
      }
    };

    fetchRenters();
  }, []);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center border-2 border-ink bg-white">
        <div className="flex items-center gap-3 text-sm text-stone">
          <Loader2 className="size-5 animate-spin text-ink" />
          Loading renters...
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error) {
    return (
      <div className="border border-[#B3261E]/40 bg-[#B3261E]/5 p-6">
        <p className="text-sm font-semibold text-[#B3261E]">{error}</p>

        <p className="mt-1 text-sm text-stone">
          Please refresh the page and try again.
        </p>
      </div>
    );
  }

  // ==========================================
  // EMPTY
  // ==========================================

  if (renters.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center border border-dashed border-ink/20 bg-paper/40 px-5 py-10 text-center">
        <div className="flex size-12 items-center justify-center border border-ink/15 bg-white">
          <Users className="size-5 text-stone" />
        </div>

        <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-ink">No renters found</h3>

        <p className="mt-1.5 text-sm text-stone">
          There are currently no registered renters.
        </p>
      </div>
    );
  }

  return (
    <div className="border-2 border-ink bg-white">
      {/* =====================================================
          DESKTOP TABLE
      ===================================================== */}

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b-2 border-ink bg-paper text-left">
              <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                Renter
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                Contact
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                NID
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                Role
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                Joined
              </th>
            </tr>
          </thead>

          <tbody>
            {renters.map((renter) => {
              const imageUrl = getRenterImage(renter.profileImage);

              return (
                <tr
                  key={renter.renterId}
                  className="border-b border-ink/10 transition-colors last:border-0 hover:bg-paper/50"
                >
                  {/* =================================================
                      RENTER
                  ================================================= */}

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={renter.fullName}
                          className="size-10 shrink-0 border border-ink/15 object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";

                            const fallback =
                              event.currentTarget.nextElementSibling;

                            if (fallback instanceof HTMLElement) {
                              fallback.classList.remove("hidden");
                            }
                          }}
                        />
                      ) : null}

                      {/* IMAGE FALLBACK */}

                      <div
                        className={`${
                          imageUrl ? "hidden" : "flex"
                        } size-10 shrink-0 items-center justify-center border border-ink/15 bg-ochre/30 text-sm font-bold text-ink`}
                      >
                        {renter.fullName?.charAt(0).toUpperCase() || "R"}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">
                          {renter.fullName}
                        </p>

                        <p className="text-xs text-stone">
                          ID #{renter.renterId}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* =================================================
                      CONTACT
                  ================================================= */}

                  <td className="px-4 py-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-sm text-ink">
                        <Mail className="size-3.5 shrink-0 text-stone" />

                        <span className="truncate">{renter.email}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-stone">
                        <Phone className="size-3.5 shrink-0 text-stone" />

                        {renter.phone || "Not provided"}
                      </div>
                    </div>
                  </td>

                  {/* =================================================
                      NID
                  ================================================= */}

                  <td className="px-4 py-4 text-sm text-graphite">
                    {renter.nidNumber || "Not provided"}
                  </td>

                  {/* =================================================
                      ROLE
                  ================================================= */}

                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 border border-ink/15 bg-paper px-2.5 py-1 text-xs font-semibold capitalize text-ink">
                      Renter
                    </span>
                  </td>

                  {/* =================================================
                      JOINED
                  ================================================= */}

                  <td className="px-4 py-4 text-sm text-stone">
                    {renter.createdAt
                      ? new Date(renter.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* =====================================================
          MOBILE CARDS
      ===================================================== */}

      <div className="divide-y divide-ink/10 md:hidden">
        {renters.map((renter) => {
          const imageUrl = getRenterImage(renter.profileImage);

          return (
            <div
              key={renter.renterId}
              className="p-5 transition-colors hover:bg-paper/50"
            >
              <div className="flex items-start gap-3">
                {/* =================================================
                    PROFILE IMAGE
                ================================================= */}

                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={renter.fullName}
                    className="size-11 shrink-0 border border-ink/15 object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";

                      const fallback = event.currentTarget.nextElementSibling;

                      if (fallback instanceof HTMLElement) {
                        fallback.classList.remove("hidden");
                      }
                    }}
                  />
                ) : null}

                {/* IMAGE FALLBACK */}

                <div
                  className={`${
                    imageUrl ? "hidden" : "flex"
                  } size-11 shrink-0 items-center justify-center border border-ink/15 bg-ochre/30 font-bold text-ink`}
                >
                  {renter.fullName?.charAt(0).toUpperCase() || "R"}
                </div>

                <div className="min-w-0">
                  <p className="font-semibold text-ink">
                    {renter.fullName}
                  </p>

                  <p className="text-xs text-stone">
                    ID #{renter.renterId}
                  </p>
                </div>
              </div>

              {/* =================================================
                  CONTACT INFORMATION
              ================================================= */}

              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center gap-2 text-ink">
                  <Mail className="size-4 shrink-0 text-stone" />

                  <span className="truncate">{renter.email}</span>
                </div>

                <div className="flex items-center gap-2 text-graphite">
                  <Phone className="size-4 shrink-0 text-stone" />

                  {renter.phone || "Not provided"}
                </div>

                <div className="flex items-center gap-2 text-graphite">
                  <User className="size-4 shrink-0 text-stone" />

                  {renter.nidNumber || "NID not provided"}
                </div>
              </div>

              {/* =================================================
                  ROLE + JOINED
              ================================================= */}

              <div className="mt-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 border border-ink/15 bg-paper px-2.5 py-1 text-xs font-semibold capitalize text-ink">
                  Renter
                </span>

                <span className="text-xs text-stone">
                  {renter.createdAt
                    ? new Date(renter.createdAt).toLocaleDateString()
                    : "—"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
