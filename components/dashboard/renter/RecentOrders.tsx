"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  CreditCard,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  Package,
} from "lucide-react";
import { toast } from "sonner";
import { formatDeadline, imageUrl } from "@/lib/utils";
import ToolReview from "./ToolReview";

export type OrderStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "active"
  | "completed"
  | "expired";

export type PaymentStatus = "unpaid" | "paid" | "cancelled";

export interface OrderTool {
  id: number;
  tool_name: string;
  description: string;
  brand: string;
  condition: string;
  rental_price_per_day: number;
  location: string;
  is_available: boolean;
  status: string;
  tool_image: string;
  category_id: number;
}

export interface RenterOrder {
  id: number;
  renter_id: number;
  tools: OrderTool[];
  start_date: string;
  end_date: string;
  duration_days: number;
  total_amount: number;
  status: OrderStatus;

  // PAYMENT STATUS
  payment_status: PaymentStatus;

  // Set when the order is approved; the order expires if unpaid by then
  payment_due_at?: string | null;

  message: string | null;
  created_at: string;
  updated_at: string;
}

interface RecentOrdersProps {
  orders: RenterOrder[];

  onPaymentStatusChange?: (
    orderId: number,
    paymentStatus: PaymentStatus,
  ) => void;
}

interface PaymentStatusResponse {
  payment_status: PaymentStatus;
}

// STATUS STYLE
const statusStyles: Record<OrderStatus, string> = {
  pending: "border-ochre/50 bg-ochre/20 text-ink",
  approved: "border-sage/40 bg-sage/10 text-sage",
  rejected: "border-rust/40 bg-rust/10 text-rust",
  active: "border-sage/40 bg-sage/10 text-sage",
  completed: "border-ink/15 bg-paper text-ink",
  expired: "border-stone/40 bg-stone/10 text-stone",
};

// FORMAT DATE
function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// CHECK END DATE
function isRentalCompleted(endDate: string) {
  if (!endDate) {
    return false;
  }

  const today = new Date();
  const rentalEndDate = new Date(endDate);

  // Compare only date, not exact time
  today.setHours(0, 0, 0, 0);
  rentalEndDate.setHours(0, 0, 0, 0);

  return today > rentalEndDate;
}

// GET DISPLAY STATUS
function getDisplayStatus(order: RenterOrder): OrderStatus {
  // Already completed
  if (order.status === "completed") {
    return "completed";
  }

  // Active rental becomes completed only after end date
  if (order.status === "active" && isRentalCompleted(order.end_date)) {
    return "completed";
  }

  // Keep active status before rental end date
  return order.status;
}

// STATUS BADGE
function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold capitalize ${
        statusStyles[status]
      }`}
    >
      {status}
    </span>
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
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-rust">{icon}</div>

      <div>
        <p className="text-xs text-stone">{label}</p>

        <p className="mt-1 text-sm font-semibold text-ink">{value}</p>
      </div>
    </div>
  );
}

// TOOL IMAGE
function getToolImage(image: string) {
  if (!image) {
    return "";
  }

  if (image.startsWith("http")) {
    return image;
  }

  return imageUrl(image);
}

// LOCAL STORAGE PAYMENT STATUS
function getSavedPaymentStatuses(): Record<number, PaymentStatus> {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const saved = localStorage.getItem("renter_payment_statuses");

    if (!saved) {
      return {};
    }

    const parsed = JSON.parse(saved);

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }

    return {};
  } catch {
    return {};
  }
}

// SAVE PAYMENT STATUS
function savePaymentStatuses(statuses: Record<number, PaymentStatus>) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem("renter_payment_statuses", JSON.stringify(statuses));
  } catch {
    // Ignore localStorage errors
  }
}

export default function RecentOrders({
  orders,
  onPaymentStatusChange,
}: RecentOrdersProps) {
  const [hiddenOrderIds, setHiddenOrderIds] = useState<number[]>([]);

  const [activeTab, setActiveTab] = useState<"visible" | "hidden">("visible");

  const [paymentLoadingId, setPaymentLoadingId] = useState<number | null>(null);

  const [paymentStatuses, setPaymentStatuses] = useState<
    Record<number, PaymentStatus>
  >({});

  useEffect(() => {
    const savedHiddenOrders = localStorage.getItem("renter_hidden_orders");

    if (savedHiddenOrders) {
      try {
        const parsed = JSON.parse(savedHiddenOrders);

        if (Array.isArray(parsed)) {
          setHiddenOrderIds(parsed);
        }
      } catch {
        setHiddenOrderIds([]);
      }
    }
  }, []);

  useEffect(() => {
    setPaymentStatuses((currentStatuses) => {
      const savedStatuses = getSavedPaymentStatuses();

      const updatedStatuses: Record<number, PaymentStatus> = {
        ...savedStatuses,
        ...currentStatuses,
      };

      orders.forEach((order) => {
        const backendStatus = order.payment_status || "unpaid";
        if (backendStatus === "paid") {
          updatedStatuses[order.id] = "paid";
          return;
        }

        /*
         * BACKEND CANCELLED
         */
        if (backendStatus === "cancelled") {
          updatedStatuses[order.id] = "cancelled";
          return;
        }

        if (updatedStatuses[order.id] === "paid") {
          return;
        }

        if (updatedStatuses[order.id] === "cancelled") {
          return;
        }

        updatedStatuses[order.id] = "unpaid";
      });

      savePaymentStatuses(updatedStatuses);

      return updatedStatuses;
    });
  }, [orders]);


  // CHECK PAYMENT STATUS FROM BACKEND
  const checkPaymentStatus = async (orderId: number) => {
    try {
      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/payment/status/${orderId}`,
        {
          method: "GET",

          headers: {
            "Content-Type": "application/json",

            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },
        },
      );

      if (!response.ok) {
        return;
      }

      const data: PaymentStatusResponse = await response.json();

      if (
        data?.payment_status !== "paid" &&
        data?.payment_status !== "cancelled" &&
        data?.payment_status !== "unpaid"
      ) {
        return;
      }

      if (
        data.payment_status === "paid" ||
        data.payment_status === "cancelled"
      ) {
        const currentPaymentOrderId = localStorage.getItem("payment_order_id");

        if (currentPaymentOrderId === String(orderId)) {
          localStorage.removeItem("payment_order_id");
        }
      }

      setPaymentStatuses((currentStatuses) => {
        const existingStatus = currentStatuses[orderId];

        if (existingStatus === "paid" && data.payment_status !== "paid") {
          return currentStatuses;
        }

        if (
          existingStatus === "cancelled" &&
          data.payment_status === "unpaid"
        ) {
          return currentStatuses;
        }

        const updatedStatuses = {
          ...currentStatuses,
          [orderId]: data.payment_status,
        };

        savePaymentStatuses(updatedStatuses);

        return updatedStatuses;
      });

      onPaymentStatusChange?.(orderId, data.payment_status);
    } catch (error) {
      console.error(
        `Failed to check payment status for order ${orderId}:`,
        error,
      );
    }
  };


  // CHECK PAYMENT AFTER STRIPE REDIRECT
  useEffect(() => {
    const paymentOrderId = localStorage.getItem("payment_order_id");

    if (!paymentOrderId) {
      return;
    }

    const orderId = Number(paymentOrderId);

    if (!orderId) {
      return;
    }

    let attempts = 0;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const checkStatus = async () => {
      attempts++;

      await checkPaymentStatus(orderId);

      if (attempts < 15) {
        timeoutId = setTimeout(checkStatus, 2000);
      }
    };

    checkStatus();

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, []);


  // CONTINUOUS PAYMENT STATUS CHECK
  useEffect(() => {
    const ordersToCheck = orders.filter((order) => {
      const currentStatus =
        paymentStatuses[order.id] || order.payment_status || "unpaid";

      return (
        (order.status === "approved" || order.status === "active") &&
        currentStatus !== "paid"
      );
    });

    if (ordersToCheck.length === 0) {
      return;
    }

    const interval = setInterval(() => {
      ordersToCheck.forEach((order) => {
        checkPaymentStatus(order.id);
      });
    }, 3000);

    return () => {
      clearInterval(interval);
    };
  }, [orders, paymentStatuses]);


  // HIDE ORDER
  const hideOrder = (orderId: number) => {
    const updatedIds = hiddenOrderIds.includes(orderId)
      ? hiddenOrderIds
      : [...hiddenOrderIds, orderId];

    setHiddenOrderIds(updatedIds);

    localStorage.setItem("renter_hidden_orders", JSON.stringify(updatedIds));

    toast.success("Order hidden successfully");
  };


  // SHOW ORDER
  const showOrder = (orderId: number) => {
    const updatedIds = hiddenOrderIds.filter((id) => id !== orderId);

    setHiddenOrderIds(updatedIds);

    localStorage.setItem("renter_hidden_orders", JSON.stringify(updatedIds));

    toast.success("Order is visible again");
  };


  // HANDLE STRIPE PAYMENT
  const handlePayment = async (orderId: number) => {
    try {
      setPaymentLoadingId(orderId);

      const token = localStorage.getItem("access_token");
      setPaymentStatuses((currentStatuses) => {
        const updatedStatuses = {
          ...currentStatuses,
          [orderId]: "unpaid" as PaymentStatus,
        };

        savePaymentStatuses(updatedStatuses);

        return updatedStatuses;
      });

      localStorage.setItem("payment_order_id", String(orderId));

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/payment/create`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",

            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },

          body: JSON.stringify({
            order_id: orderId,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Payment creation failed");
      }

  
      if (data?.checkout_url) {
        window.location.href = data.checkout_url;

        return;
      }

  
      if (data?.url) {
        window.location.href = data.url;

        return;
      }

      throw new Error("Stripe checkout URL not found");
    } catch (error) {
      console.error("Payment error:", error);

      setPaymentLoadingId(null);

      localStorage.removeItem("payment_order_id");

      toast.error(
        error instanceof Error ? error.message : "Unable to start payment",
      );
    }
  };


  // VISIBLE / HIDDEN ORDERS
  const visibleOrders = orders.filter(
    (order) => !hiddenOrderIds.includes(order.id),
  );

  const hiddenOrders = orders.filter((order) =>
    hiddenOrderIds.includes(order.id),
  );

  const currentOrders = activeTab === "visible" ? visibleOrders : hiddenOrders;

  const recentOrders = currentOrders.slice(0, 5);

  return (
    <section className="space-y-5">
      {/* TABS */}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("visible")}
          className={`flex items-center gap-2 border px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "visible"
              ? "border-ink bg-ink text-paper"
              : "border-ink/15 text-stone hover:border-ink/40 hover:text-ink"
          }`}
        >
          <Eye className="size-3.5" />
          Visible
          <span
            className={`px-1.5 py-0.5 text-[11px] ${
              activeTab === "visible"
                ? "bg-paper/20 text-paper"
                : "bg-ink/5 text-ink"
            }`}
          >
            {visibleOrders.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("hidden")}
          className={`flex items-center gap-2 border px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "hidden"
              ? "border-ink bg-ink text-paper"
              : "border-ink/15 text-stone hover:border-ink/40 hover:text-ink"
          }`}
        >
          <EyeOff className="size-3.5" />
          Hidden
          <span
            className={`px-1.5 py-0.5 text-[11px] ${
              activeTab === "hidden"
                ? "bg-paper/20 text-paper"
                : "bg-ink/5 text-ink"
            }`}
          >
            {hiddenOrders.length}
          </span>
        </button>
      </div>

      {/* EMPTY STATE */}

      {recentOrders.length === 0 ? (
        <div className="border border-dashed border-ink/20 bg-paper/40 px-5 py-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center border border-ink/15 bg-white">
            {activeTab === "visible" ? (
              <Package className="size-6 text-ink" />
            ) : (
              <EyeOff className="size-6 text-stone" />
            )}
          </div>

          <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
            {activeTab === "visible" ? "No visible orders" : "No hidden orders"}
          </h3>

          <p className="mx-auto mt-1 max-w-md text-sm text-stone">
            {activeTab === "visible"
              ? "Your rental orders will appear here."
              : "Orders that you hide will appear here."}
          </p>
        </div>
      ) : (
        /* ORDER CARDS */

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {recentOrders.map((order) => {
            const currentPaymentStatus =
              paymentStatuses[order.id] || order.payment_status || "unpaid";

            const displayStatus = getDisplayStatus(order);

            const isPaymentLoading = paymentLoadingId === order.id;

            const canShowPaymentArea =
              activeTab === "visible" &&
              (order.status === "approved" || order.status === "active") &&
              displayStatus !== "completed";

            const canPay =
              activeTab === "visible" &&
              order.status === "approved" &&
              displayStatus !== "completed" &&
              (currentPaymentStatus === "unpaid" ||
                currentPaymentStatus === "cancelled");

            const isPaid = currentPaymentStatus === "paid";

            return (
              <article
                key={order.id}
                className="flex h-full flex-col border border-ink/15 bg-white transition-colors hover:border-ink/40"
              >
                {/* CARD HEADER */}

                <div className="border-b border-ink/10 bg-paper/50 px-5 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                          Order #{order.id}
                        </h3>

                        <StatusBadge status={displayStatus} />
                      </div>

                      <p className="mt-1 text-xs text-stone">
                        Ordered on {formatDate(order.created_at)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-stone">Total amount</p>

                      <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-rust">
                        ৳{Number(order.total_amount).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* CARD BODY */}

                <div className="flex flex-1 flex-col p-5">
                  {/* RENTAL DETAILS */}

                  <div>
                    <div className="mb-3">
                      <h4 className="text-sm font-semibold text-ink">
                        Rental details
                      </h4>

                      <p className="mt-1 text-xs text-stone">
                        Your rental period and duration
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 border border-ink/12 bg-paper/50 p-4 sm:grid-cols-3">
                      <InfoItem
                        icon={<CalendarDays className="size-4" />}
                        label="Start date"
                        value={formatDate(order.start_date)}
                      />

                      <InfoItem
                        icon={<CalendarDays className="size-4" />}
                        label="End date"
                        value={formatDate(order.end_date)}
                      />

                      <InfoItem
                        icon={<Clock className="size-4" />}
                        label="Duration"
                        value={`${order.duration_days} ${
                          order.duration_days === 1 ? "day" : "days"
                        }`}
                      />
                    </div>
                  </div>

                  {/* DIVIDER */}

                  <div className="my-5 h-px bg-ink/10" />

                  {/* ORDERED TOOLS */}

                  <div>
                    <div className="mb-3">
                      <h4 className="text-sm font-semibold text-ink">
                        Ordered tools
                      </h4>

                      <p className="mt-1 text-xs text-stone">
                        Tools included in this rental order
                      </p>
                    </div>

                    <div className="space-y-3">
                      {order.tools.map((tool) => (
                        <div
                          key={tool.id}
                          className="border border-ink/12 bg-paper/50"
                        >
                          <div className="flex items-center gap-3 p-3">
                          {/* TOOL IMAGE */}

                          <div className="size-16 shrink-0 overflow-hidden border border-ink/10 bg-paper">
                            {tool.tool_image ? (
                              <img
                                src={getToolImage(tool.tool_image)}
                                alt={tool.tool_name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <Package className="size-6 text-stone" />
                              </div>
                            )}
                          </div>

                          {/* TOOL INFORMATION */}

                          <div className="min-w-0 flex-1">
                            <h5 className="truncate text-sm font-semibold text-ink">
                              {tool.tool_name}
                            </h5>

                            <p className="mt-1 text-xs text-stone">
                              Brand: {tool.brand || "N/A"}
                            </p>

                            <div className="mt-1 flex items-center gap-1 text-xs text-stone">
                              <MapPin className="size-3" />

                              <span className="truncate">
                                {tool.location || "N/A"}
                              </span>
                            </div>
                          </div>

                          {/* PRICE */}

                          <div className="shrink-0 text-right">
                            <p className="text-xs text-stone">Per day</p>

                            <p className="mt-1 text-sm font-bold text-rust">
                              ৳
                              {Number(
                                tool.rental_price_per_day,
                              ).toLocaleString()}
                            </p>
                          </div>
                          </div>

                          {/* REVIEW (completed rentals only) */}

                          {displayStatus === "completed" && (
                            <ToolReview orderId={order.id} toolId={tool.id} />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* MESSAGE */}

                  {order.message && (
                    <>
                      <div className="my-5 h-px bg-ink/10" />

                      <div className="border border-ink/12 bg-paper/50 p-4">
                        <p className="text-xs font-semibold text-ink">
                          Message
                        </p>

                        <p className="mt-1 text-sm leading-6 text-graphite">
                          {order.message}
                        </p>
                      </div>
                    </>
                  )}

                  {/* ACTION */}

                  <div className="mt-auto space-y-3 pt-5">
                    {/* PAYMENT */}

                    {canShowPaymentArea && (
                      <>
                        {/* PAID */}

                        {isPaid && (
                          <button
                            type="button"
                            disabled
                            className="flex w-full cursor-not-allowed items-center justify-center gap-2 border border-sage/40 bg-sage/10 px-4 py-3 text-sm font-semibold text-sage"
                          >
                            <CreditCard className="size-4" />
                            Paid
                          </button>
                        )}

                        {/* PAYMENT DEADLINE */}

                        {!isPaid && canPay && order.payment_due_at && (
                          <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-rust">
                            <Clock className="size-3.5" />
                            Pay by {formatDeadline(order.payment_due_at)}
                          </p>
                        )}

                        {/* PAY WITH STRIPE */}

                        {!isPaid && canPay && (
                          <button
                            type="button"
                            onClick={() => handlePayment(order.id)}
                            disabled={isPaymentLoading}
                            className="group flex w-full items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isPaymentLoading ? (
                              <>
                                <Loader2 className="size-4 animate-spin" />
                                Redirecting to Stripe...
                              </>
                            ) : (
                              <>
                                <CreditCard className="size-4" />
                                Pay with Stripe
                                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                              </>
                            )}
                          </button>
                        )}
                      </>
                    )}

                    {/* HIDE / SHOW */}

                    {activeTab === "visible" ? (
                      <button
                        type="button"
                        onClick={() => hideOrder(order.id)}
                        className="flex w-full items-center justify-center gap-2 border-2 border-ink/25 bg-transparent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink"
                      >
                        <EyeOff className="size-4" />
                        Hide order
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => showOrder(order.id)}
                        className="flex w-full items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
                      >
                        <Eye className="size-4" />
                        Show order
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
