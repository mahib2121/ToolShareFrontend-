"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Check,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  Package,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";

import api from "@/lib/axios";
import { formatDeadline, imageUrl } from "@/lib/utils";

// TOOL
interface Tool {
  id: number;
  tool_name: string;
  brand: string;
  rental_price_per_day: string | number;
  location: string;
  tool_image?: string;
}

// RENTER
interface Renter {
  renterId: number;
  name: string;
  email: string;
  phone?: string;
}

// ORDER
interface Order {
  id: number;
  renter_id: number;
  renter: Renter;
  tools: Tool[];
  start_date: string;
  end_date: string;
  duration_days: number;
  total_amount: string | number;
  status: "pending" | "approved" | "rejected" | "active" | "completed" | "expired";
  payment_due_at?: string | null;
  message?: string | null;
  created_at: string;
}

// OWNER ORDERS
export default function OwnerOrders({ ownerId }: { ownerId: number }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [hiddenOrders, setHiddenOrders] = useState<number[]>([]);
  const [showHidden, setShowHidden] = useState(false);

  // LOAD HIDDEN ORDERS
  useEffect(() => {
    const savedHiddenOrders = localStorage.getItem("owner_hidden_orders");

    if (!savedHiddenOrders) return;

    try {
      const parsed = JSON.parse(savedHiddenOrders);

      if (Array.isArray(parsed)) {
        setHiddenOrders(parsed);
      }
    } catch (error) {
      console.error("Failed to load hidden orders:", error);
      setHiddenOrders([]);
    }
  }, []);

  // FETCH ORDERS
  const fetchOrders = async () => {
    try {
      setLoading(true);

      const response = await api.get<Order[]>(`/owner/orders/${ownerId}`);

      setOrders(response.data || []);
    } catch (error: any) {
      console.error("Failed to load owner orders:", error);

      const message = error?.response?.data?.message;

      if (Array.isArray(message)) {
        toast.error(message[0]);
      } else {
        toast.error(message || "Failed to load orders");
      }
    } finally {
      setLoading(false);
    }
  };

  // FETCH WHEN OWNER ID AVAILABLE
  useEffect(() => {
    if (ownerId) {
      fetchOrders();
    }
  }, [ownerId]);

  // HIDE ORDER
  const handleHideOrder = (orderId: number) => {
    const updatedHiddenOrders = hiddenOrders.includes(orderId)
      ? hiddenOrders
      : [...hiddenOrders, orderId];

    setHiddenOrders(updatedHiddenOrders);

    localStorage.setItem(
      "owner_hidden_orders",
      JSON.stringify(updatedHiddenOrders),
    );

    toast.success("Order hidden successfully");
  };

  // SHOW ORDER
  const handleShowOrder = (orderId: number) => {
    const updatedHiddenOrders = hiddenOrders.filter((id) => id !== orderId);

    setHiddenOrders(updatedHiddenOrders);

    localStorage.setItem(
      "owner_hidden_orders",
      JSON.stringify(updatedHiddenOrders),
    );

    toast.success("Order restored successfully");
  };

  // APPROVE
  const handleApprove = async (orderId: number) => {
    try {
      setActionLoading(orderId);

      const response = await api.put<Order>(`/owner/orders/${orderId}/approve`);

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: response.data.status,
              }
            : order,
        ),
      );

      toast.success("Order approved successfully");
    } catch (error: any) {
      console.error("Approve order error:", error);

      const message = error?.response?.data?.message;

      if (Array.isArray(message)) {
        toast.error(message[0]);
      } else {
        toast.error(message || "Failed to approve order");
      }
    } finally {
      setActionLoading(null);
    }
  };

  // REJECT
  const handleReject = async (orderId: number) => {
    try {
      setActionLoading(orderId);

      const response = await api.patch<Order>(
        `/owner/orders/${orderId}/reject`,
      );

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: response.data.status,
              }
            : order,
        ),
      );

      toast.success("Order rejected successfully");
    } catch (error: any) {
      console.error("Reject order error:", error);

      const message = error?.response?.data?.message;

      if (Array.isArray(message)) {
        toast.error(message[0]);
      } else {
        toast.error(message || "Failed to reject order");
      }
    } finally {
      setActionLoading(null);
    }
  };

  // VISIBLE ORDERS
  const visibleOrders = orders.filter(
    (order) => !hiddenOrders.includes(order.id),
  );

  // HIDDEN ORDERS
  const hiddenOrderList = orders.filter((order) =>
    hiddenOrders.includes(order.id),
  );

  // CURRENT ORDERS
  const currentOrders = showHidden ? hiddenOrderList : visibleOrders;

  // LOADING
  if (loading) {
    return (
      <div className="flex min-h-[260px] items-center justify-center">
        <div className="flex items-center gap-3 border border-ink/15 bg-paper/50 px-5 py-3">
          <Loader2 className="size-5 animate-spin text-rust" />

          <span className="text-sm font-medium text-graphite">
            Loading orders...
          </span>
        </div>
      </div>
    );
  }

  // MAIN
  return (
    <div className="space-y-5">
      {/* HEADER */}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-ink">
            Rental orders
          </h2>

          <p className="mt-1 text-sm text-stone">
            Manage rental requests for your tools.
          </p>
        </div>

        {/* TABS */}

        <div className="flex w-full gap-2 sm:w-fit">
          <button
            type="button"
            onClick={() => setShowHidden(false)}
            className={`flex flex-1 items-center justify-center gap-2 border px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-none ${
              !showHidden
                ? "border-ink bg-ink text-paper"
                : "border-ink/15 text-stone hover:border-ink/40 hover:text-ink"
            }`}
          >
            <Eye className="size-3.5" />
            Visible
            <span
              className={`px-1.5 py-0.5 text-[10px] ${
                !showHidden ? "bg-paper/15 text-paper" : "bg-ink/10 text-ink"
              }`}
            >
              {visibleOrders.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowHidden(true)}
            className={`flex flex-1 items-center justify-center gap-2 border px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-none ${
              showHidden
                ? "border-ink bg-ink text-paper"
                : "border-ink/15 text-stone hover:border-ink/40 hover:text-ink"
            }`}
          >
            <EyeOff className="size-3.5" />
            Hidden
            <span
              className={`px-1.5 py-0.5 text-[10px] ${
                showHidden ? "bg-paper/15 text-paper" : "bg-ink/10 text-ink"
              }`}
            >
              {hiddenOrderList.length}
            </span>
          </button>
        </div>
      </div>

      {/* SECTION INFO */}

      <div className="flex items-center justify-between border border-ink/12 bg-paper/50 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center border border-ink/15 bg-white text-ink">
            {showHidden ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">
              {showHidden ? "Hidden orders" : "Visible orders"}
            </p>

            <p className="mt-0.5 text-xs text-stone">
              {showHidden
                ? "Orders hidden from the main list."
                : "Your current rental orders."}
            </p>
          </div>
        </div>

        <span className="hidden border border-ink/15 bg-white px-2.5 py-1 text-xs font-semibold text-ink sm:block">
          {currentOrders.length}{" "}
          {currentOrders.length === 1 ? "order" : "orders"}
        </span>
      </div>

      {/* EMPTY STATE */}

      {currentOrders.length === 0 && (
        <div className="border border-dashed border-ink/20 bg-paper/40 px-5 py-10 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center border border-ink/15 bg-white text-ink">
            {showHidden ? (
              <EyeOff className="size-5" />
            ) : (
              <Package className="size-5" />
            )}
          </div>

          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
            {showHidden ? "No hidden orders" : "No visible orders"}
          </h3>

          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-stone">
            {showHidden
              ? "Orders that you hide will appear here."
              : "You do not have any visible rental orders at the moment."}
          </p>
        </div>
      )}

      {/* ORDER GRID */}

      {currentOrders.length > 0 && (
        <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
          {currentOrders.map((order) => (
            <div
              key={order.id}
              className="flex h-full flex-col border border-ink/15 bg-white transition-colors hover:border-ink"
            >
              {/* CARD HEADER */}

              <div className="border-b border-ink/10 bg-paper/60 px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                        Order #{order.id}
                      </h3>

                      <StatusBadge status={order.status} />
                    </div>

                    <p className="mt-1 text-xs text-stone">
                      Ordered on{" "}
                      {new Date(order.created_at).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  {/* TOTAL */}

                  <div className="shrink-0 text-right">
                    <p className="font-[family-name:var(--font-display)] text-xl font-bold text-rust">
                      ৳{Number(order.total_amount).toLocaleString()}
                    </p>

                    <p className="text-xs text-stone">Total</p>
                  </div>
                </div>
              </div>

              {/* CARD BODY */}

              <div className="flex flex-1 flex-col p-5">
                {/* RENTER INFORMATION */}

                <div>
                  <div className="mb-2.5 flex items-center gap-2.5">
                    <div className="flex size-8 shrink-0 items-center justify-center border border-ink/15 bg-paper text-ink">
                      <User className="size-4" />
                    </div>

                    <p className="text-sm font-semibold text-ink">
                      Renter information
                    </p>
                  </div>

                  {/* EMAIL + PHONE */}

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {/* EMAIL */}

                    <div className="min-w-0 border border-ink/12 bg-paper/50 px-3 py-2.5">
                      <p className="text-xs text-stone">Email</p>

                      <p className="mt-0.5 truncate text-sm font-semibold text-ink">
                        {order.renter?.email || "-"}
                      </p>
                    </div>

                    {/* PHONE */}

                    <div className="border border-ink/12 bg-paper/50 px-3 py-2.5">
                      <p className="text-xs text-stone">Phone</p>

                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        {order.renter?.phone || "-"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* RENTAL DETAILS */}

                <div className="mt-5">
                  <p className="mb-2.5 text-sm font-semibold text-ink">
                    Rental period
                  </p>

                  <div className="grid grid-cols-3 gap-2">
                    <InfoItem
                      icon={<CalendarDays className="size-3.5" />}
                      label="Start"
                      value={formatDate(order.start_date)}
                    />

                    <InfoItem
                      icon={<CalendarDays className="size-3.5" />}
                      label="End"
                      value={formatDate(order.end_date)}
                    />

                    <InfoItem
                      icon={<Clock className="size-3.5" />}
                      label="Duration"
                      value={`${order.duration_days} ${
                        order.duration_days === 1 ? "day" : "days"
                      }`}
                    />
                  </div>
                </div>

                {/* TOOLS */}

                <div className="mt-5">
                  <div className="mb-2.5 flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center border border-ink/15 bg-paper text-ink">
                      <Package className="size-4" />
                    </div>

                    <p className="text-sm font-semibold text-ink">
                      Ordered tools
                    </p>
                  </div>

                  <div className="space-y-2">
                    {order.tools?.map((tool) => (
                      <div
                        key={tool.id}
                        className="flex items-center gap-3 border border-ink/12 bg-paper/50 p-2.5"
                      >
                        {/* IMAGE */}

                        {tool.tool_image ? (
                          <img
                            src={imageUrl(tool.tool_image)}
                            alt={tool.tool_name}
                            className="size-12 shrink-0 border border-ink/15 object-cover"
                          />
                        ) : (
                          <div className="flex size-12 shrink-0 items-center justify-center border border-ink/15 bg-white text-stone">
                            <Package className="size-4" />
                          </div>
                        )}

                        {/* TOOL INFO */}

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">
                            {tool.tool_name}
                          </p>

                          <p className="mt-0.5 truncate text-xs text-stone">
                            {tool.brand}
                          </p>

                          <div className="mt-0.5 flex items-center gap-1 text-xs text-stone">
                            <MapPin className="size-3 shrink-0" />

                            <span className="truncate">{tool.location}</span>
                          </div>
                        </div>

                        {/* PRICE */}

                        <div className="shrink-0 text-right">
                          <p className="text-sm font-semibold text-rust">
                            ৳
                            {Number(tool.rental_price_per_day).toLocaleString()}
                          </p>

                          <p className="text-xs text-stone">/day</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* MESSAGE */}

                {order.message && (
                  <div className="mt-5 border-l-2 border-ochre bg-paper/60 px-4 py-3">
                    <p className="text-xs font-semibold text-ink">
                      Renter message
                    </p>

                    <p className="mt-1 text-sm leading-6 text-graphite">
                      {order.message}
                    </p>
                  </div>
                )}

                {/* BOTTOM ACTION AREA */}

                <div className="mt-auto pt-5">
                  {/* APPROVE / REJECT */}

                  {order.status === "pending" && (
                    <div className="border-t border-ink/10 pt-4">
                      <div className="flex gap-2">
                        {/* REJECT */}

                        <button
                          type="button"
                          onClick={() => handleReject(order.id)}
                          disabled={actionLoading === order.id}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 border-2 border-rust bg-transparent px-3 py-2.5 text-sm font-semibold text-rust transition-colors hover:bg-rust hover:text-paper disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {actionLoading === order.id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <X className="size-4" />
                          )}
                          Reject
                        </button>

                        {/* APPROVE */}

                        <button
                          type="button"
                          onClick={() => handleApprove(order.id)}
                          disabled={actionLoading === order.id}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 border-2 border-ink bg-ink px-3 py-2.5 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {actionLoading === order.id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Check className="size-4" />
                          )}
                          Approve
                        </button>
                      </div>
                    </div>
                  )}

                  {/* APPROVED */}

                  {order.status === "approved" && (
                    <div className="border-t border-ink/10 pt-4">
                      <div className="flex items-center justify-center gap-1.5 border border-sage/40 bg-sage/10 px-3 py-2.5 text-xs font-semibold text-sage">
                        <Check className="size-3.5" />
                        Order has been approved
                      </div>

                      {order.payment_due_at && (
                        <p className="mt-2 text-center text-xs text-stone">
                          Renter must pay by{" "}
                          {formatDeadline(order.payment_due_at)}
                        </p>
                      )}
                    </div>
                  )}

                  {/* EXPIRED */}

                  {order.status === "expired" && (
                    <div className="border-t border-ink/10 pt-4">
                      <div className="flex items-center justify-center gap-1.5 border border-stone/40 bg-stone/10 px-3 py-2.5 text-xs font-semibold text-stone">
                        <X className="size-3.5" />
                        Expired: not paid by the deadline
                      </div>
                    </div>
                  )}

                  {/* REJECTED */}

                  {order.status === "rejected" && (
                    <div className="border-t border-ink/10 pt-4">
                      <div className="flex items-center justify-center gap-1.5 border border-rust/40 bg-rust/10 px-3 py-2.5 text-xs font-semibold text-rust">
                        <X className="size-3.5" />
                        Order has been rejected
                      </div>
                    </div>
                  )}

                  {/* HIDE / SHOW ORDER */}

                  <div
                    className={`${
                      order.status === "pending" ||
                      order.status === "approved" ||
                      order.status === "rejected" ||
                      order.status === "expired"
                        ? "mt-3"
                        : ""
                    }`}
                  >
                    {showHidden ? (
                      <button
                        type="button"
                        onClick={() => handleShowOrder(order.id)}
                        className="inline-flex w-full items-center justify-center gap-2 border-2 border-ink/25 bg-transparent px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink"
                      >
                        <Eye className="size-4" />
                        Show order
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleHideOrder(order.id)}
                        className="inline-flex w-full items-center justify-center gap-2 border-2 border-ink/25 bg-transparent px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink"
                      >
                        <EyeOff className="size-4" />
                        Hide order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// INFO ITEM

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="border border-ink/12 bg-paper/50 px-2.5 py-2.5">
      <div className="flex items-center gap-1.5 text-stone">
        {icon}

        <span className="text-xs">{label}</span>
      </div>

      <p className="mt-1 text-xs font-semibold leading-4 text-ink sm:text-sm">
        {value}
      </p>
    </div>
  );
}

// DATE FORMAT

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// STATUS BADGE

function StatusBadge({ status }: { status: Order["status"] }) {
  const styles: Record<Order["status"], string> = {
    pending: "border-ochre/50 bg-ochre/20 text-ink",

    approved: "border-sage/40 bg-sage/10 text-sage",

    rejected: "border-rust/40 bg-rust/10 text-rust",

    active: "border-sage/40 bg-sage/10 text-sage",

    completed: "border-ink/15 bg-paper text-ink",

    expired: "border-stone/40 bg-stone/10 text-stone",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
}
