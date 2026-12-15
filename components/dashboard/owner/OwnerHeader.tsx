"use client";

import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { ChevronDown } from "lucide-react";
import api from "@/lib/axios";

interface Owner {
  id: number;
  name: string;
  email: string;
  phone?: string;
  profile_image?: string;
}

interface OwnerToken {
  email: string;
  sub?: number;
  role?: string;
}

interface OwnerHeaderProps {
  owner: Owner | null;
}

export default function OwnerHeader({ owner }: OwnerHeaderProps) {
  const [headerOwner, setHeaderOwner] = useState<Owner | null>(owner);

  useEffect(() => {
    if (owner) {
      setHeaderOwner(owner);
    }
  }, [owner]);

  useEffect(() => {
    const loadOwner = async () => {
      try {
        const token = localStorage.getItem("access_token");

        if (!token) return;

        const decoded = jwtDecode<OwnerToken>(token);

        if (!decoded.email) return;

        const { data: currentOwner } = await api.get<Owner>("/owner/me");

        if (currentOwner) {
          setHeaderOwner(currentOwner);
        }
      } catch (error) {
        console.error("Failed to load owner header data:", error);
      }
    };

    loadOwner();
  }, []);

  const ownerName = headerOwner?.name?.trim() || "Owner";
  const ownerEmail = headerOwner?.email || "Owner account";
  const initial = ownerName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 flex min-h-[82px] items-center justify-between border-b border-ink/10 bg-paper/95 px-4 sm:px-6 lg:px-8">
      {/* LEFT SIDE */}

      <div className="min-w-0">
        <p className="truncate font-[family-name:var(--font-display)] text-lg font-bold leading-tight text-ink sm:text-xl">
          Manage your ToolShare account
        </p>

        <p className="mt-1 hidden text-xs text-stone sm:block">
          Keep your tools, orders and profile up to date.
        </p>
      </div>

      {/* RIGHT SIDE */}

      <div className="ml-4 flex items-center gap-3 sm:gap-5">
        {/* PROFILE */}

        <div className="flex items-center gap-3 border border-ink/15 bg-white px-2.5 py-2 sm:px-3">
          {/* PROFILE IMAGE */}

          <div className="relative shrink-0">
            {headerOwner?.profile_image ? (
              <img
                src={headerOwner.profile_image}
                alt={ownerName}
                className="size-10 border border-ink/15 bg-paper object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="flex size-10 items-center justify-center border border-ink/15 bg-ochre/30 font-[family-name:var(--font-display)] text-sm font-bold text-ink">
                {initial}
              </div>
            )}

            {/* ONLINE DOT */}

            <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-sage" />
          </div>

          {/* OWNER INFO */}

          <div className="hidden min-w-0 sm:block">
            <div className="flex items-center gap-1.5">
              <p className="max-w-[180px] truncate text-sm font-semibold leading-tight text-ink">
                {ownerName}
              </p>

              <ChevronDown className="size-3.5 shrink-0 text-stone" />
            </div>

            <p
              className="mt-1 max-w-[210px] truncate text-xs leading-tight text-stone"
              title={ownerEmail}
            >
              {ownerEmail}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
