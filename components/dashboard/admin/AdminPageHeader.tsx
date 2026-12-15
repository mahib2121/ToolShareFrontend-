"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface AdminPageHeaderProps {
  title: string;
  description: string;
}

export default function AdminPageHeader({
  title,
  description,
}: AdminPageHeaderProps) {
  return (
    <div className="mb-8">
      {/* BACK TO DASHBOARD */}

      <Link
        href="/admin/dashboard"
        className="group mb-4 inline-flex items-center gap-2 text-sm font-medium text-stone transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
        Back to dashboard
      </Link>

      {/* TITLE */}

      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
        {title}
      </h1>

      {/* DESCRIPTION */}

      <p className="mt-2 max-w-2xl text-sm leading-7 text-graphite">
        {description}
      </p>
    </div>
  );
}
