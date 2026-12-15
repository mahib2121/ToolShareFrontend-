"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp,
  CheckCircle2,
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
  Tag,
  X,
} from "lucide-react";

import { getPublicTools, PublicTool } from "@/lib/toolapi";
import PublicToolCard from "@/components/tools/PublicToolCard";
import Navbar from "@/components/landing/navbar";
import Footer from "@/components/landing/Footer";

export default function ToolsPage() {
  const [tools, setTools] = useState<PublicTool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [location, setLocation] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    const fetchTools = async () => {
      try {
        setLoading(true);
        setError(false);

        const data = await getPublicTools();
        setTools(data);
      } catch (err) {
        console.error("Failed to load tools:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchTools();
  }, []);

  /* ================= FILTER OPTIONS ================= */

  const categories = useMemo(() => {
    return Array.from(
      new Map(
        tools
          .filter((tool) => tool.category)
          .map((tool) => [tool.category!.id, tool.category!.name]),
      ).values(),
    );
  }, [tools]);

  const locations = useMemo(() => {
    return Array.from(
      new Set(tools.map((tool) => tool.location).filter(Boolean)),
    );
  }, [tools]);

  /* FILTER + SEARCH + SORT  */
  const filteredTools = useMemo(() => {
    let result = [...tools];

    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((tool) =>
        [
          tool.tool_name,
          tool.brand,
          tool.description,
          tool.location,
          tool.category?.name,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query)),
      );
    }

    if (category !== "all") {
      result = result.filter((tool) => tool.category?.name === category);
    }

    if (location !== "all") {
      result = result.filter((tool) => tool.location === location);
    }

    if (availability === "available") {
      result = result.filter((tool) => tool.is_available);
    }

    if (availability === "unavailable") {
      result = result.filter((tool) => !tool.is_available);
    }

    if (sort === "price-low") {
      result.sort(
        (a, b) =>
          Number(a.rental_price_per_day) - Number(b.rental_price_per_day),
      );
    }

    if (sort === "price-high") {
      result.sort(
        (a, b) =>
          Number(b.rental_price_per_day) - Number(a.rental_price_per_day),
      );
    }

    if (sort === "name") {
      result.sort((a, b) => a.tool_name.localeCompare(b.tool_name));
    }

    if (sort === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
    }

    return result;
  }, [tools, search, category, location, availability, sort]);

  const hasFilters =
    search ||
    category !== "all" ||
    location !== "all" ||
    availability !== "all" ||
    sort !== "newest";

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setLocation("all");
    setAvailability("all");
    setSort("newest");
  };

  const selectClass =
    "h-11 w-full cursor-pointer appearance-none border border-ink/20 bg-paper/60 px-4 pr-10 text-sm font-medium text-ink outline-none transition-colors hover:border-ink/40 focus:border-ink focus:bg-white";

  return (
    <main className="min-h-screen bg-paper text-ink">
      <Navbar />

      {/* HEADER */}
      <section className="relative overflow-hidden border-b border-ink/10">
        <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

        <div className="relative mx-auto max-w-[1200px] px-5 pb-10 pt-12 sm:px-8 lg:px-10 lg:pt-14">
          <div className="mb-5 inline-flex items-center gap-2 border border-ink/20 bg-white px-3 py-1.5 text-xs font-semibold text-ink">
            <span className="size-1.5 rounded-full bg-sage" />
            Community marketplace
          </div>

          <h1 className="max-w-2xl font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-5xl">
            Find the right tool for the job.
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-graphite">
            Browse tools shared by people in your community. Search, filter, and
            find exactly what you need.
          </p>

          {/* SEARCH + FILTERS */}
          <div className="mt-8 border-2 border-ink bg-white">
            {/* SEARCH */}
            <div className="border-b border-ink/15 p-4 sm:p-5">
              <div className="flex items-center gap-3 border border-ink/20 bg-paper/60 px-4 py-3 transition-colors focus-within:border-ink focus-within:bg-white">
                <Search className="size-4 shrink-0 text-stone" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tools, brands, locations..."
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-[#8A8983]"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="flex size-7 shrink-0 items-center justify-center text-stone transition-colors hover:bg-ink/5 hover:text-ink"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
            </div>

            {/* FILTER PANEL */}
            <div className="p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex size-8 items-center justify-center border border-ink/15 bg-paper text-ink">
                  <SlidersHorizontal className="size-4" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-ink">
                    Refine your search
                  </p>

                  <p className="text-xs text-stone">
                    Filter tools by category, location and availability
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {/* CATEGORY */}
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <Tag className="size-3.5 text-stone" />

                    <span className="text-xs font-semibold text-ink">
                      Category
                    </span>
                  </div>

                  <div className="relative">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className={selectClass}
                    >
                      <option value="all">All categories</option>

                      {categories.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-stone" />
                  </div>
                </div>

                {/* LOCATION */}
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-stone" />

                    <span className="text-xs font-semibold text-ink">
                      Location
                    </span>
                  </div>

                  <div className="relative">
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className={selectClass}
                    >
                      <option value="all">All locations</option>

                      {locations.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-stone" />
                  </div>
                </div>

                {/* AVAILABILITY */}
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <CheckCircle2 className="size-3.5 text-stone" />

                    <span className="text-xs font-semibold text-ink">
                      Availability
                    </span>
                  </div>

                  <div className="relative">
                    <select
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      className={selectClass}
                    >
                      <option value="all">Any availability</option>

                      <option value="available">Available</option>

                      <option value="unavailable">Unavailable</option>
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-stone" />
                  </div>
                </div>

                {/* SORT */}
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <ArrowDownUp className="size-3.5 text-stone" />

                    <span className="text-xs font-semibold text-ink">
                      Sort by
                    </span>
                  </div>

                  <div className="relative">
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                      className={selectClass}
                    >
                      <option value="newest">Newest</option>

                      <option value="price-low">Price: Low to High</option>

                      <option value="price-high">Price: High to Low</option>

                      <option value="name">Name: A-Z</option>
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-stone" />
                  </div>
                </div>
              </div>
            </div>

            {/* ACTIVE FILTER */}
            {hasFilters && (
              <div className="flex items-center justify-between gap-3 border-t border-ink/15 bg-paper/50 px-4 py-3 sm:px-5">
                <p className="text-sm text-graphite">
                  <span className="font-bold text-ink">
                    {filteredTools.length}
                  </span>{" "}
                  {filteredTools.length === 1 ? "tool" : "tools"} found
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="border border-ink/25 bg-white px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 pb-24 pt-10 sm:px-8 lg:px-10">
        {/* LOADING */}

        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
              <div key={item} className="border border-ink/12 bg-white">
                <div className="aspect-[4/3] animate-pulse bg-ink/10" />

                <div className="space-y-3 p-4">
                  <div className="h-5 w-32 animate-pulse bg-ink/10" />

                  <div className="h-3 w-20 animate-pulse bg-ink/5" />

                  <div className="flex justify-between border-t border-ink/10 pt-3">
                    <div className="h-3 w-24 animate-pulse bg-ink/10" />

                    <div className="h-3 w-16 animate-pulse bg-ink/5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="border border-[#B3261E]/40 bg-[#B3261E]/5 px-6 py-14 text-center">
            <div className="mx-auto flex size-11 items-center justify-center border border-ink/15 bg-white text-[#B3261E]">
              <X className="size-5" />
            </div>

            <p className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-ink">
              Unable to load tools.
            </p>

            <p className="mt-2 text-sm text-graphite">
              Please make sure the backend is running and try again.
            </p>
          </div>
        )}

        {/* EMPTY */}

        {!loading && !error && filteredTools.length === 0 && (
          <div className="border border-dashed border-ink/20 bg-paper/40 px-5 py-14 text-center">
            <div className="mx-auto flex size-11 items-center justify-center border border-ink/15 bg-white text-[#8A8983]">
              <Search className="size-5" />
            </div>

            <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold text-ink">
              No tools found
            </h2>

            <p className="mt-2 text-sm text-stone">
              Try changing your search or filters.
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:border-rust hover:bg-rust"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* TOOLS */}

        {!loading && !error && filteredTools.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredTools.map((tool) => (
              <div key={tool.id} className="min-w-0">
                <PublicToolCard tool={tool} />
              </div>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
