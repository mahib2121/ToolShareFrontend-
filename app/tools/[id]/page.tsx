"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { DateRange } from "react-day-picker";
import { format, parseISO, subDays } from "date-fns";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Loader2,
  UserRound,
  Tag,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { getBookedDates, getPublicToolById, PublicTool } from "@/lib/toolapi";
import { createOrder } from "@/lib/orderApi";
import Navbar from "@/components/landing/navbar";
import Footer from "@/components/landing/Footer";
import { imageUrl } from "@/lib/utils";

export default function ToolDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [tool, setTool] = useState<PublicTool | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [bookedRanges, setBookedRanges] = useState<{ from: Date; to: Date }[]>(
    [],
  );
  const [message, setMessage] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  const toolId = Number(params.id);

  useEffect(() => {
    if (!toolId || Number.isNaN(toolId)) {
      setError(true);
      setLoading(false);
      return;
    }

    const fetchTool = async () => {
      try {
        setLoading(true);
        setError(false);

        const data = await getPublicToolById(toolId);
        setTool(data);
      } catch (err) {
        console.error("Failed to load tool:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchTool();

    // Grey out dates other orders already hold. If this fails we only lose
    // the hint: the backend still rejects overlapping bookings with a 409.
    getBookedDates(toolId)
      .then((ranges) =>
        setBookedRanges(
          ranges.map((b) => ({
            from: parseISO(b.start_date),
            to: subDays(parseISO(b.end_date), 1),
          })),
        ),
      )
      .catch((err) => console.error("Failed to load booked dates:", err));
  }, [toolId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-paper text-ink">
        <Navbar />

        <div className="flex min-h-[70vh] items-center justify-center px-4">
          <div className="flex flex-col items-center gap-4">
            <div className="flex size-14 items-center justify-center border border-ink/15 bg-white">
              <Loader2 className="size-6 animate-spin text-ink" />
            </div>

            <p className="text-sm font-medium text-stone">
              Loading tool details...
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !tool) {
    return (
      <main className="min-h-screen bg-paper text-ink">
        <Navbar />

        <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
          <div className="w-full max-w-md border-2 border-ink bg-white p-8 text-center">
            <div className="mx-auto mb-5 flex size-12 items-center justify-center border border-ink/15 bg-paper text-rust">
              <Wrench className="size-6" />
            </div>

            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-ink">
              Tool not found
            </h2>

            <p className="mt-2 text-sm text-graphite">
              We couldn't find the tool you're looking for.
            </p>

            <Link
              href="/tools"
              className="mt-6 inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
            >
              <ArrowLeft className="size-4" />
              Back to tools
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const imageSrc = imageUrl(tool.tool_image, "/placeholder-tool.jpg");

  const price = Number(tool.rental_price_per_day);

  const durationDays =
    dateRange?.from && dateRange?.to
      ? Math.ceil(
          (dateRange.to.getTime() - dateRange.from.getTime()) /
            (1000 * 60 * 60 * 24),
        )
      : 0;

  const estimatedTotal = durationDays * price;

  const formatDateForApi = (date: Date) => {
    return format(date, "yyyy-MM-dd");
  };

  const handlePlaceOrder = async () => {
    if (!dateRange?.from) {
      toast.error("Please select a start date.");
      return;
    }

    if (!dateRange?.to) {
      toast.error("Please select an end date.");
      return;
    }

    if (durationDays <= 0) {
      toast.error("End date must be after start date.");
      return;
    }

    const token = localStorage.getItem("access_token");

    if (!token) {
      toast.error("Please sign in to place an order.");
      router.push(`/renter?redirect=/tools/${tool.id}`);
      return;
    }

    try {
      setPlacingOrder(true);

      await createOrder({
        tool_ids: [tool.id],
        start_date: formatDateForApi(dateRange.from),
        end_date: formatDateForApi(dateRange.to),
        message: message.trim() || undefined,
      });

      toast.success("Order placed successfully!");
      router.push("/renter/orders");
    } catch (err: any) {
      console.error("Failed to place order:", err);

      const backendMessage = err?.response?.data?.message;

      if (Array.isArray(backendMessage)) {
        toast.error(backendMessage.join(", "));
      } else {
        toast.error(
          backendMessage || "Unable to place the order. Please try again.",
        );
      }
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <main className="min-h-screen bg-paper text-ink">
      <Navbar />

      <div className="relative overflow-hidden border-b border-ink/10">
        <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

        <div className="relative mx-auto max-w-[1200px] px-5 pb-10 pt-8 sm:px-8 lg:px-10">
          {/* BACK BUTTON */}
          <Link
            href="/tools"
            className="group inline-flex items-center gap-2 text-sm font-medium text-stone transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Back to tools
          </Link>

          {/* HERO SECTION */}
          <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            {/* IMAGE CARD */}
            <div className="border-2 border-ink bg-white p-2">
              <div className="relative h-[300px] overflow-hidden bg-paper sm:h-[350px] lg:h-[360px]">
                <img
                  src={imageSrc}
                  alt={tool.tool_name}
                  className="h-full w-full object-cover"
                />

                {/* AVAILABLE */}
                <div className="absolute left-3 top-3">
                  <div className="inline-flex items-center gap-1.5 border border-sage/40 bg-[#EEF3EF] px-2.5 py-1 text-xs font-semibold text-[#3B6049]">
                    <span className="size-1.5 rounded-full bg-sage" />
                    Available
                  </div>
                </div>

                {/* VERIFIED */}
                <div className="absolute bottom-3 left-3">
                  <div className="inline-flex items-center gap-1.5 border border-ink bg-ink px-2.5 py-1 text-xs font-semibold text-paper">
                    <ShieldCheck className="size-3.5 text-ochre" />
                    Verified listing
                  </div>
                </div>
              </div>
            </div>

            {/* BASIC INFORMATION */}
            <div className="border border-ink/15 bg-white p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1.5 border border-ink/15 bg-paper px-2.5 py-1 text-xs font-semibold text-ink">
                  <Tag className="size-3.5 text-stone" />
                  {tool.category?.name || "Tool"}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-sage">
                  <CheckCircle2 className="size-4" />
                  Verified
                </div>
              </div>

              <h1 className="mt-5 font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl">
                {tool.tool_name}
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-graphite">
                {tool.description ||
                  "A reliable tool available for rental through ToolShare."}
              </p>

              <div className="mt-6 flex flex-wrap items-end justify-between gap-5 border-t border-ink/10 pt-6">
                <div>
                  <p className="text-xs font-medium text-stone">Rental price</p>

                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="font-[family-name:var(--font-display)] text-3xl font-bold text-rust">
                      ৳{price}
                    </span>

                    <span className="text-sm font-medium text-stone">
                      / day
                    </span>
                  </div>
                </div>

                <div className="border border-sage/40 bg-sage/10 px-4 py-2.5 text-right">
                  <p className="text-xs font-medium text-stone">
                    Availability
                  </p>

                  <p className="mt-0.5 text-sm font-bold text-[#3B6049]">
                    Ready to rent
                  </p>
                </div>
              </div>

              {/* OWNER */}
              <div className="mt-6 flex items-center gap-3 border border-ink/12 bg-paper/50 p-4">
                <div className="flex size-10 items-center justify-center border border-ink/15 bg-ochre/30">
                  <UserRound className="size-5 text-ink" />
                </div>

                <div>
                  <p className="text-xs font-medium text-stone">Listed by</p>

                  <p className="mt-0.5 text-sm font-bold text-ink">
                    {tool.owner?.name || "Tool Owner"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER SECTION */}
      <div className="mx-auto grid max-w-[1200px] gap-6 px-5 pb-24 pt-8 sm:px-8 lg:grid-cols-[1fr_390px] lg:px-10">
        {/* LEFT CONTENT */}
        <div className="space-y-6">
          {/* ABOUT */}
          <div className="border border-ink/15 bg-white p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex size-9 items-center justify-center border border-ink/15 bg-paper">
                <Wrench className="size-4 text-ink" />
              </div>

              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">
                About this tool
              </h2>
            </div>

            <p className="max-w-2xl text-sm leading-7 text-graphite">
              {tool.description ||
                "This tool is available for rental through ToolShare. Please review the tool information and select your preferred rental dates."}
            </p>
          </div>

          {/* BRAND / CONDITION / CATEGORY */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {/* BRAND */}
            <div className="border border-ink/12 bg-white px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex size-8 items-center justify-center border border-ink/15 bg-paper">
                  <Wrench className="size-4 text-ink" />
                </div>

                <span className="text-xs font-medium text-stone">Brand</span>
              </div>

              <p className="mt-2 text-sm font-bold text-ink">
                {tool.brand || "Not specified"}
              </p>
            </div>

            {/* CONDITION */}
            <div className="border border-ink/12 bg-white px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex size-8 items-center justify-center border border-ink/15 bg-paper">
                  <CheckCircle2 className="size-4 text-sage" />
                </div>

                <span className="text-xs font-medium text-stone">
                  Condition
                </span>
              </div>

              <p className="mt-2 text-sm font-bold text-ink">
                {tool.condition || "Good"}
              </p>
            </div>

            {/* CATEGORY */}
            <div className="border border-ink/12 bg-white px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex size-8 items-center justify-center border border-ink/15 bg-paper">
                  <Tag className="size-4 text-ink" />
                </div>

                <span className="text-xs font-medium text-stone">
                  Category
                </span>
              </div>

              <p className="mt-2 truncate text-sm font-bold text-ink">
                {tool.category?.name || "Not specified"}
              </p>
            </div>
          </div>

          {/* LOCATION */}
          <div className="border border-ink/15 bg-white p-5">
            <div className="flex items-center gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center border border-ink/15 bg-paper">
                <MapPin className="size-5 text-rust" />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium text-stone">
                  Pickup location
                </p>

                <p className="mt-1 text-sm font-bold text-ink">
                  {tool.location || "Location not specified"}
                </p>
              </div>
            </div>
          </div>

          {/* TRUST CARDS */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="border border-ink/12 bg-paper/50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center border border-ink/15 bg-white">
                  <ShieldCheck className="size-4 text-sage" />
                </div>

                <div>
                  <p className="text-sm font-bold text-ink">
                    Verified listing
                  </p>

                  <p className="mt-0.5 text-xs text-stone">
                    Reviewed by ToolShare
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-ink/12 bg-paper/50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center border border-ink/15 bg-white">
                  <CheckCircle2 className="size-4 text-sage" />
                </div>

                <div>
                  <p className="text-sm font-bold text-ink">Rental ready</p>

                  <p className="mt-0.5 text-xs text-stone">
                    Available for booking
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RENTAL FORM */}
        <div className="h-fit lg:sticky lg:top-24">
          <div className="border-2 border-ink bg-white p-5 shadow-[3px_3px_0_#211F1C]">
            <div className="mb-5 border-b border-ink/15 pb-4">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink">
                Rent this tool
              </h2>

              <p className="mt-1 text-xs leading-5 text-stone">
                Select your preferred rental period.
              </p>
            </div>

            {/* DATE PICKER */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-ink">
                Rental dates
              </label>

              <Popover>
                <PopoverTrigger
                  type="button"
                  className="flex w-full items-center justify-between border border-ink/20 bg-paper/60 px-4 py-3 text-left text-sm transition-colors hover:border-ink/40 focus-visible:border-ink"
                >
                  <div className="flex items-center gap-2">
                    <CalendarDays className="size-4 text-stone" />

                    <span
                      className={
                        dateRange?.from
                          ? "font-semibold text-ink"
                          : "text-[#8A8983]"
                      }
                    >
                      {dateRange?.from
                        ? dateRange.to
                          ? `${format(
                              dateRange.from,
                              "MMM d, yyyy",
                            )} - ${format(dateRange.to, "MMM d, yyyy")}`
                          : format(dateRange.from, "MMM d, yyyy")
                        : "Select rental dates"}
                    </span>
                  </div>

                  <ArrowUpRight className="size-4 text-stone" />
                </PopoverTrigger>

                <PopoverContent
                  className="w-auto border-2 border-ink bg-white p-2"
                  align="start"
                >
                  <Calendar
                    mode="range"
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={1}
                    disabled={[{ before: new Date() }, ...bookedRanges]}
                    excludeDisabled
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* MESSAGE */}
            <div className="mt-4">
              <label className="mb-2 block text-sm font-semibold text-ink">
                Message
                <span className="ml-1 text-xs font-normal text-stone">
                  (optional)
                </span>
              </label>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                placeholder="Add a message for the owner..."
                className="w-full resize-none border border-ink/20 bg-paper/60 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-[#8A8983] focus:border-ink focus:bg-white"
              />
            </div>

            {/* ORDER SUMMARY */}
            {durationDays > 0 && (
              <div className="mt-5 border border-ink/12 bg-paper/50 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone">
                    {durationDays} rental day
                    {durationDays > 1 ? "s" : ""}
                  </span>

                  <span className="font-semibold text-ink">
                    ৳{price} × {durationDays}
                  </span>
                </div>

                <div className="my-3 h-px bg-ink/10" />

                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-ink">
                    Estimated total
                  </span>

                  <span className="font-[family-name:var(--font-display)] text-xl font-bold text-rust">
                    ৳{estimatedTotal}
                  </span>
                </div>
              </div>
            )}

            {/* PLACE ORDER */}
            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={placingOrder}
              className="mt-5 flex w-full items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-3.5 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust disabled:cursor-not-allowed disabled:opacity-50"
            >
              {placingOrder ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Placing order...
                </>
              ) : (
                <>
                  Place rental request
                  <ArrowUpRight className="size-4" />
                </>
              )}
            </button>

            <p className="mt-3 text-center text-xs leading-5 text-stone">
              Your request will be sent to the tool owner for approval.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
