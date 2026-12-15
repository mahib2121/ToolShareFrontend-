"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Clock, Loader2, MapPin, X, Wrench } from "lucide-react";
import { toast } from "sonner";
import adminApi from "@/lib/adminAxios";
import { imageUrl } from "@/lib/utils";

interface Tool {
  id: number;
  tool_name: string;
  description: string;
  brand: string;
  condition: string;
  rental_price_per_day: string | number;
  location: string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
  status: "pending" | "approved" | "rejected";
  tool_image: string;
  category_id: number;
}

type ToolStatus = "all" | "pending" | "approved" | "rejected";

export default function AdminToolsTable() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [activeStatus, setActiveStatus] = useState<ToolStatus>("pending");

  const fetchTools = async () => {
    try {
      setLoading(true);

      const response = await adminApi.get<Tool[]>("/owner/tools");

      setTools(response.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load tools");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTools();
  }, []);

  const filteredTools = useMemo(() => {
    if (activeStatus === "all") {
      return tools;
    }

    return tools.filter((tool) => tool.status === activeStatus);
  }, [tools, activeStatus]);

  const updateStatus = async (
    toolId: number,
    status: "approved" | "rejected",
  ) => {
    try {
      setUpdatingId(toolId);

      const response = await adminApi.patch<Tool>(
        `/admin/tools/${toolId}/status`,
        {
          status,
        },
      );

      setTools((currentTools) =>
        currentTools.map((tool) => (tool.id === toolId ? response.data : tool)),
      );

      toast.success(
        status === "approved"
          ? "Tool approved successfully"
          : "Tool rejected successfully",
      );
    } catch (error: any) {
      console.error(error);

      toast.error(error?.response?.data?.message || `Failed to ${status} tool`);
    } finally {
      setUpdatingId(null);
    }
  };

  const statusCounts = {
    all: tools.length,
    pending: tools.filter((tool) => tool.status === "pending").length,
    approved: tools.filter((tool) => tool.status === "approved").length,
    rejected: tools.filter((tool) => tool.status === "rejected").length,
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-8 w-24 animate-pulse bg-ink/10" />
          ))}
        </div>

        <div className="space-y-px border-2 border-ink bg-white p-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-12 animate-pulse bg-ink/10" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* ================================================= */}
      {/* STATUS TABS */}
      {/* ================================================= */}

      <div className="flex flex-wrap gap-2">
        {[
          { key: "pending", label: "Pending", icon: Clock },
          { key: "approved", label: "Approved", icon: Check },
          { key: "rejected", label: "Rejected", icon: X },
          { key: "all", label: "All", icon: Wrench },
        ].map(({ key, label, icon: Icon }) => {
          const isActive = activeStatus === key;

          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveStatus(key as ToolStatus)}
              className={`flex items-center gap-2 border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                isActive
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/15 bg-white text-stone hover:border-ink/40 hover:text-ink"
              }`}
            >
              <Icon className="size-3.5" />

              <span>{label}</span>

              <span
                className={`px-1.5 py-0.5 text-[11px] ${
                  isActive ? "bg-paper/15 text-paper" : "bg-paper text-stone"
                }`}
              >
                {statusCounts[key as ToolStatus]}
              </span>
            </button>
          );
        })}
      </div>

      {/* ================================================= */}
      {/* EMPTY STATE */}
      {/* ================================================= */}

      {filteredTools.length === 0 ? (
        <div className="border border-dashed border-ink/20 bg-paper/40 px-5 py-10 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center border border-ink/15 bg-white text-stone">
            <Wrench className="size-5" />
          </div>

          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
            No {activeStatus === "all" ? "" : activeStatus} tools
          </h3>

          <p className="mt-1.5 text-sm text-stone">
            There are no tools in this category right now.
          </p>
        </div>
      ) : (
        <>
          {/* ================================================= */}
          {/* DESKTOP TABLE */}
          {/* ================================================= */}

          <div className="hidden border-2 border-ink bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-ink bg-paper text-left">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                      Tool
                    </th>

                    <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                      Brand
                    </th>

                    <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                      Condition
                    </th>

                    <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                      Price
                    </th>

                    <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                      Location
                    </th>

                    <th className="px-4 py-3 text-left text-xs font-semibold text-stone">
                      Status
                    </th>

                    <th className="px-4 py-3 text-right text-xs font-semibold text-stone">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTools.map((tool) => (
                    <tr
                      key={tool.id}
                      className="border-b border-ink/10 transition-colors last:border-0 hover:bg-paper/50"
                    >
                      {/* TOOL */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden border border-ink/15 bg-paper">
                            {tool.tool_image ? (
                              <img
                                src={imageUrl(tool.tool_image)}
                                alt={tool.tool_name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Wrench className="size-5 text-stone" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[190px] truncate text-sm font-semibold text-ink">
                              {tool.tool_name}
                            </p>

                            <p className="mt-0.5 max-w-[220px] truncate text-xs text-stone">
                              {tool.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* BRAND */}

                      <td className="px-4 py-4 text-sm text-graphite">
                        {tool.brand}
                      </td>

                      {/* CONDITION */}

                      <td className="px-4 py-4 text-sm text-graphite">
                        {tool.condition}
                      </td>

                      {/* PRICE */}

                      <td className="px-4 py-4 text-sm font-semibold text-rust">
                        ৳{Number(tool.rental_price_per_day).toLocaleString()}
                        <span className="text-xs font-medium text-stone">
                          {" "}
                          /day
                        </span>
                      </td>

                      {/* LOCATION */}

                      <td className="px-4 py-4">
                        <div className="flex max-w-[150px] items-center gap-1.5 truncate text-sm text-graphite">
                          <MapPin className="size-3.5 shrink-0 text-stone" />
                          <span className="truncate">{tool.location}</span>
                        </div>
                      </td>

                      {/* STATUS */}

                      <td className="px-4 py-4">
                        <StatusBadge status={tool.status} />
                      </td>

                      {/* ACTION */}

                      <td className="px-4 py-4">
                        {tool.status === "pending" ? (
                          <ActionButtons
                            toolId={tool.id}
                            updatingId={updatingId}
                            onApprove={() => updateStatus(tool.id, "approved")}
                            onReject={() => updateStatus(tool.id, "rejected")}
                          />
                        ) : (
                          <div className="text-right">
                            <span className="text-xs text-stone">
                              No action
                            </span>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ================================================= */}
          {/* MOBILE / TABLET CARDS */}
          {/* ================================================= */}

          <div className="grid gap-4 lg:hidden">
            {filteredTools.map((tool) => (
              <div
                key={tool.id}
                className="border border-ink/15 bg-white p-4"
              >
                {/* TOP */}

                <div className="flex gap-3">
                  <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden border border-ink/15 bg-paper">
                    {tool.tool_image ? (
                      <img
                        src={imageUrl(tool.tool_image)}
                        alt={tool.tool_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Wrench className="size-5 text-stone" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-[family-name:var(--font-display)] text-base font-bold text-ink">
                          {tool.tool_name}
                        </h3>

                        <p className="mt-1 truncate text-xs text-stone">
                          {tool.brand}
                        </p>
                      </div>

                      <StatusBadge status={tool.status} />
                    </div>
                  </div>
                </div>

                {/* DESCRIPTION */}

                <p className="mt-4 line-clamp-2 text-sm leading-6 text-graphite">
                  {tool.description}
                </p>

                {/* INFO */}

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="border border-ink/12 bg-paper/50 p-3">
                    <p className="text-xs text-stone">
                      Price
                    </p>

                    <p className="mt-1 text-sm font-semibold text-rust">
                      ৳{Number(tool.rental_price_per_day).toLocaleString()}
                      <span className="text-xs font-medium text-stone">
                        {" "}
                        /day
                      </span>
                    </p>
                  </div>

                  <div className="border border-ink/12 bg-paper/50 p-3">
                    <p className="text-xs text-stone">
                      Condition
                    </p>

                    <p className="mt-1 truncate text-sm font-semibold text-ink">
                      {tool.condition}
                    </p>
                  </div>
                </div>

                {/* LOCATION */}

                <div className="mt-3 flex items-center gap-1.5 text-sm text-graphite">
                  <MapPin className="size-3.5 shrink-0 text-stone" />
                  <span className="truncate">{tool.location}</span>
                </div>

                {/* ACTION */}

                {tool.status === "pending" && (
                  <div className="mt-4 border-t border-ink/10 pt-4">
                    <ActionButtons
                      toolId={tool.id}
                      updatingId={updatingId}
                      onApprove={() => updateStatus(tool.id, "approved")}
                      onReject={() => updateStatus(tool.id, "rejected")}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ================================================= */
/* STATUS BADGE */
/* ================================================= */

function StatusBadge({
  status,
}: {
  status: "pending" | "approved" | "rejected";
}) {
  const styles = {
    pending: "border-ochre/50 bg-ochre/20 text-ink",
    approved: "border-sage/40 bg-sage/10 text-sage",
    rejected: "border-rust/40 bg-rust/10 text-rust",
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold capitalize ${styles[status]}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

/* ================================================= */
/* ACTION BUTTONS */
/* ================================================= */

function ActionButtons({
  toolId,
  updatingId,
  onApprove,
  onReject,
}: {
  toolId: number;
  updatingId: number | null;
  onApprove: () => void;
  onReject: () => void;
}) {
  const isUpdating = updatingId === toolId;

  return (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        disabled={isUpdating}
        onClick={onApprove}
        className="inline-flex items-center gap-1.5 border-2 border-ink bg-ink px-3 py-1.5 text-xs font-semibold text-paper transition-colors hover:border-sage hover:bg-sage disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isUpdating ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Check className="size-3.5" />
        )}
        Approve
      </button>

      <button
        type="button"
        disabled={isUpdating}
        onClick={onReject}
        className="inline-flex items-center gap-1.5 border-2 border-rust bg-transparent px-3 py-1.5 text-xs font-semibold text-rust transition-colors hover:bg-rust hover:text-paper disabled:cursor-not-allowed disabled:opacity-50"
      >
        <X className="size-3.5" />
        Reject
      </button>
    </div>
  );
}
