"use client";

import { useEffect, useState } from "react";
import { Loader2, Mail, Phone, UserRound, Users } from "lucide-react";

import adminApi from "@/lib/adminAxios";
import { imageUrl } from "@/lib/utils";

interface Owner {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  profile_image?: string | null;
  role: string;
  nidNumber?: string | null;
  created_at: string;
  updated_at: string;
}

export default function OwnersTable() {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // PROFILE IMAGE URL
  // --------------------------------------------------

  const getProfileImageUrl = (profileImage?: string | null) => {
    if (!profileImage) {
      return "";
    }

    const image = profileImage.trim();

    if (!image) {
      return "";
    }

    return imageUrl(image);
  };

  // --------------------------------------------------
  // FETCH OWNERS
  // --------------------------------------------------

  useEffect(() => {
    const fetchOwners = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await adminApi.get("/owner/listall");

        console.log("Owners API response:", response.data);

        setOwners(Array.isArray(response.data) ? response.data : []);
      } catch (error: any) {
        console.error("Failed to fetch owners:", error);

        setError(error?.response?.data?.message || "Failed to load owners.");
      } finally {
        setLoading(false);
      }
    };

    fetchOwners();
  }, []);

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center border-2 border-ink bg-white">
        <div className="flex items-center gap-3 text-sm text-stone">
          <Loader2 className="size-5 animate-spin text-ink" />
          Loading owners...
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // ERROR
  // --------------------------------------------------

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

  // --------------------------------------------------
  // EMPTY
  // --------------------------------------------------

  if (owners.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center border border-dashed border-ink/20 bg-paper/40 px-5 py-10 text-center">
        <div className="flex size-12 items-center justify-center border border-ink/15 bg-white">
          <Users className="size-5 text-stone" />
        </div>

        <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-ink">No owners found</h3>

        <p className="mt-1.5 text-sm text-stone">
          There are currently no registered owners.
        </p>
      </div>
    );
  }

  // --------------------------------------------------
  // TABLE
  // --------------------------------------------------

  return (
    <div className="border-2 border-ink bg-white">
      {/* DESKTOP */}

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b-2 border-ink bg-paper text-left">
              <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                Owner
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
            {owners.map((owner) => {
              const imageUrl = getProfileImageUrl(owner.profile_image);

              return (
                <tr
                  key={owner.id}
                  className="border-b border-ink/10 transition-colors last:border-0 hover:bg-paper/50"
                >
                  {/* OWNER */}

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={owner.name}
                          className="size-10 shrink-0 border border-ink/15 object-cover"
                          onError={(event) => {
                            console.error(
                              "Owner profile image failed:",
                              imageUrl,
                            );

                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex size-10 shrink-0 items-center justify-center border border-ink/15 bg-ochre/30 text-sm font-bold text-ink">
                          {owner.name?.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {owner.name}
                        </p>

                        <p className="text-xs text-stone">ID #{owner.id}</p>
                      </div>
                    </div>
                  </td>

                  {/* CONTACT */}

                  <td className="px-4 py-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-sm text-ink">
                        <Mail className="size-3.5 shrink-0 text-stone" />
                        {owner.email}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-stone">
                        <Phone className="size-3.5 shrink-0 text-stone" />
                        {owner.phone || "Not provided"}
                      </div>
                    </div>
                  </td>

                  {/* NID */}

                  <td className="px-4 py-4 text-sm text-graphite">
                    {owner.nidNumber || "Not provided"}
                  </td>

                  {/* ROLE */}

                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 border border-ink/15 bg-paper px-2.5 py-1 text-xs font-semibold capitalize text-ink">
                      {owner.role || "Owner"}
                    </span>
                  </td>

                  {/* JOINED */}

                  <td className="px-4 py-4 text-sm text-stone">
                    {owner.created_at
                      ? new Date(owner.created_at).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MOBILE */}

      <div className="divide-y divide-ink/10 md:hidden">
        {owners.map((owner) => {
          const imageUrl = getProfileImageUrl(owner.profile_image);

          return (
            <div
              key={owner.id}
              className="p-5 transition-colors hover:bg-paper/50"
            >
              {/* OWNER */}

              <div className="flex items-start gap-3">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={owner.name}
                    className="size-11 shrink-0 border border-ink/15 object-cover"
                    onError={(event) => {
                      console.error("Owner profile image failed:", imageUrl);

                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex size-11 shrink-0 items-center justify-center border border-ink/15 bg-ochre/30 font-bold text-ink">
                    {owner.name?.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="font-semibold text-ink">{owner.name}</p>

                  <p className="text-xs text-stone">ID #{owner.id}</p>
                </div>
              </div>

              {/* INFORMATION */}

              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center gap-2 text-ink">
                  <Mail className="size-4 shrink-0 text-stone" />
                  <span className="truncate">{owner.email}</span>
                </div>

                <div className="flex items-center gap-2 text-graphite">
                  <Phone className="size-4 shrink-0 text-stone" />
                  {owner.phone || "Not provided"}
                </div>

                <div className="flex items-center gap-2 text-graphite">
                  <UserRound className="size-4 shrink-0 text-stone" />
                  {owner.nidNumber || "NID not provided"}
                </div>
              </div>

              {/* FOOTER */}

              <div className="mt-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 border border-ink/15 bg-paper px-2.5 py-1 text-xs font-semibold capitalize text-ink">
                  {owner.role || "Owner"}
                </span>

                <span className="text-xs text-stone">
                  {owner.created_at
                    ? new Date(owner.created_at).toLocaleDateString()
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
