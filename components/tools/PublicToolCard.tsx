"use client";

import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import type { PublicTool } from "@/lib/toolapi";
import { imageUrl } from "@/lib/utils";

interface PublicToolCardProps {
  tool: PublicTool;
}

export default function PublicToolCard({ tool }: PublicToolCardProps) {
  const imageSrc = imageUrl(tool.tool_image, "/placeholder-tool.jpg");

  return (
    <Link
      href={`/tools/${tool.id}`}
      className="group flex h-full flex-col border border-ink/12 bg-white transition-colors hover:border-ink/40"
    >
      {/* IMAGE */}
      <div className="relative aspect-[4/3] overflow-hidden border-b border-ink/12 bg-paper">
        <img
          src={imageSrc}
          alt={tool.tool_name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Availability */}
        <div className="absolute left-3 top-3">
          <span
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold ${
              tool.is_available
                ? "border-sage/40 bg-[#EEF3EF] text-[#3B6049]"
                : "border-ink/15 bg-white text-stone"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                tool.is_available ? "bg-sage" : "bg-stone/60"
              }`}
            />

            {tool.is_available ? "Available" : "Unavailable"}
          </span>
        </div>
      </div>

      {/* CONTENT */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="truncate font-[family-name:var(--font-display)] text-lg font-bold text-ink transition-colors group-hover:text-rust">
            {tool.tool_name}
          </h2>

          <p className="shrink-0 pt-1 text-sm font-semibold text-rust">
            ৳{Number(tool.rental_price_per_day).toLocaleString()}
            <span className="text-xs font-medium text-stone">/day</span>
          </p>
        </div>

        <p className="mt-1 truncate text-xs text-stone">
          {tool.category?.name ?? "Uncategorized"}
          {tool.brand ? ` · ${tool.brand}` : ""}
        </p>

        {/* Description */}
        {tool.description && (
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-graphite">
            {tool.description}
          </p>
        )}

        <div className="flex-1" />

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink/10 pt-3">
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-stone">
            <MapPin className="size-3.5 shrink-0 text-rust" />
            <span className="truncate">{tool.location}</span>
          </span>

          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-ink transition-colors group-hover:text-rust">
            View details
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}
