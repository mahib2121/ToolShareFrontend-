"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Home,
  PackageCheck,
  ArrowRight,
  Loader2,
} from "lucide-react";
import api from "@/lib/axios";

interface PaymentStatusResponse {
  payment_status: "unpaid" | "paid" | "cancelled";
}

export default function PaymentSuccess() {
  const [paymentStatus, setPaymentStatus] = useState<
    "unpaid" | "paid" | "cancelled" | null
  >(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkPaymentStatus = async () => {
      try {
        const orderId = localStorage.getItem("payment_order_id");

        if (!orderId) {
          setPaymentStatus("unpaid");
          return;
        }

        const response = await api.get<PaymentStatusResponse>(
          `/payment/status/${orderId}`,
        );

        setPaymentStatus(response.data.payment_status);
      } catch (error) {
        console.error("Failed to check payment status:", error);
        setPaymentStatus("unpaid");
      } finally {
        setLoading(false);
      }
    };

    checkPaymentStatus();
  }, []);

  // LOADING

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4">
        <div className="flex items-center gap-3 border border-ink/15 bg-white px-6 py-4">
          <Loader2 className="size-5 animate-spin text-ink" />

          <span className="text-sm font-medium text-ink">
            Checking payment status...
          </span>
        </div>
      </div>
    );
  }

  // CANCELLED

  if (paymentStatus === "cancelled") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-10">
        <div className="w-full max-w-2xl border-2 border-ink bg-white p-8 text-center">
          <div className="mx-auto flex size-16 items-center justify-center border-2 border-ink bg-rust">
            <CheckCircle2 className="size-8 text-paper" />
          </div>

          <h1 className="mt-6 font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink">
            Payment cancelled
          </h1>

          <p className="mt-3 text-sm text-graphite">
            Your payment was cancelled.
          </p>

          <Link
            href="/renter/orders"
            className="mt-7 inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-6 py-3.5 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
          >
            <PackageCheck className="size-4" />
            Back to orders
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  //PAID

  return (
    <div className="min-h-screen bg-paper px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[80vh] max-w-2xl items-center justify-center">
        <div className="w-full border-2 border-ink bg-white shadow-[3px_3px_0_#211F1C]">
          {/* HEADER */}

          <div className="relative overflow-hidden bg-ink px-6 py-10 text-center sm:px-10">
            <div className="mx-auto flex size-16 items-center justify-center border-2 border-paper bg-sage">
              <CheckCircle2 className="size-8 text-paper" strokeWidth={2.5} />
            </div>

            <h1 className="mt-6 font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-paper sm:text-4xl">
              Payment successful
            </h1>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-paper/70 sm:text-base">
              Your payment has been completed successfully. Your rental order
              has been recorded.
            </p>
          </div>

          {/* BODY */}

          <div className="px-6 py-8 sm:px-10">
            <div className="grid gap-4 sm:grid-cols-2">
              {/* PAYMENT */}

              <div className="border border-ink/12 bg-paper/50 p-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center border border-ink/15 bg-white">
                    <CreditCard className="size-5 text-ink" />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-stone">Payment</p>

                    <p className="mt-1 inline-flex items-center gap-1.5 border border-sage/40 bg-sage/10 px-2.5 py-0.5 text-xs font-semibold text-[#3B6049]">
                      <span className="size-1.5 rounded-full bg-sage" />
                      Paid
                    </p>
                  </div>
                </div>
              </div>

              {/* ORDER */}

              <div className="border border-ink/12 bg-paper/50 p-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center border border-ink/15 bg-white">
                    <PackageCheck className="size-5 text-sage" />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-stone">Order</p>

                    <p className="mt-1 text-sm font-semibold text-ink">
                      Payment received
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* INFO */}

            <div className="mt-6 border border-ink/12 bg-paper/50 p-5">
              <p className="text-sm leading-6 text-graphite">
                Thank you for using ToolShare. Your payment information has been
                securely processed through Stripe. You can now return to your
                orders and check your rental details.
              </p>
            </div>

            {/* BUTTONS */}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {/* PAID BUTTON */}

              <button
                type="button"
                disabled
                className="flex flex-1 cursor-not-allowed items-center justify-center gap-2 border-2 border-sage/40 bg-sage/10 px-5 py-3 text-sm font-semibold text-[#3B6049]"
              >
                <CheckCircle2 className="size-4" />
                Paid
              </button>

              {/* ORDERS */}

              <Link
                href="/renter/orders"
                className="flex flex-1 items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
              >
                <PackageCheck className="size-4" />
                View my orders
              </Link>

              {/* DASHBOARD */}

              <Link
                href="/renter"
                className="flex flex-1 items-center justify-center gap-2 border-2 border-ink/25 bg-transparent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink"
              >
                <Home className="size-4" />
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
