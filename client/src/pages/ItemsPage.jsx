import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ListingCard from "../components/ListingCard.jsx";
import api from "../lib/api.js";

const categories = [
  ["", "All categories"],
  ["books", "Books"],
  ["cycles", "Cycles"],
  ["laptops", "Laptops"],
  ["electronics", "Electronics"],
  ["calculators", "Calculators"],
];

const sortOptions = [
  ["newest", "Newest first"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
];

function readFilters(params) {
  return {
    search: params.get("search") || "",
    category: params.get("category") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    sort: sortOptions.some(([value]) => value === params.get("sort"))
      ? params.get("sort")
      : "newest",
    page: Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1),
  };
}

function queryStringFrom(filters, { includePage = true } = {}) {
  const params = new URLSearchParams();

  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice !== "") params.set("minPrice", filters.minPrice);
  if (filters.maxPrice !== "") params.set("maxPrice", filters.maxPrice);
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (includePage && filters.page > 1) params.set("page", String(filters.page));

  return params;
}

function validatePriceInputs(minPrice, maxPrice) {
  if (minPrice !== "" && (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) {
    return "Minimum price must be zero or more.";
  }
  if (maxPrice !== "" && (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0)) {
    return "Maximum price must be zero or more.";
  }
  if (minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice)) {
    return "Minimum price must not be greater than maximum price.";
  }
  return "";
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4" aria-label="Loading listings">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="animate-pulse overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <div className="aspect-[4/3] bg-stone-200" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-3/4 rounded bg-stone-200" />
            <div className="h-4 w-1/3 rounded bg-stone-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ItemsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => readFilters(searchParams), [searchParams]);
  const [searchInput, setSearchInput] = useState(filters.search);
  const [minInput, setMinInput] = useState(filters.minPrice);
  const [maxInput, setMaxInput] = useState(filters.maxPrice);
  const [priceError, setPriceError] = useState("");
  const [result, setResult] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setSearchInput(filters.search);
    setMinInput(filters.minPrice);
    setMaxInput(filters.maxPrice);
  }, [filters.search, filters.minPrice, filters.maxPrice]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const current = new URLSearchParams(window.location.search);
      const next = new URLSearchParams(current);
      const term = searchInput.trim();
      const currentTerm = current.get("search") || "";

      if (term === currentTerm) return;

      if (term) next.set("search", term);
      else next.delete("search");

      next.delete("page");
      if (next.toString() !== current.toString()) {
        setSearchParams(next, { replace: true });
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput, setSearchParams]);

  useEffect(() => {
    const validationError = validatePriceInputs(filters.minPrice, filters.maxPrice);
    setPriceError(validationError);

    if (validationError) {
      setLoading(false);
      setError("");
      setResult({ items: [], pagination: null });
      return undefined;
    }

    const controller = new AbortController();
    const params = {
      page: filters.page,
      limit: 20,
      sort: filters.sort,
    };

    if (filters.search) params.search = filters.search;
    if (filters.category) params.category = filters.category;
    if (filters.minPrice !== "") params.minPrice = filters.minPrice;
    if (filters.maxPrice !== "") params.maxPrice = filters.maxPrice;

    setLoading(true);
    setError("");

    api
      .get("/items", { params, signal: controller.signal })
      .then(({ data }) => {
        setResult({
          items: data.items,
          pagination: data.pagination,
        });
      })
      .catch((requestError) => {
        if (requestError.code !== "ERR_CANCELED") {
          setError(requestError.response?.data?.error || "Could not load listings. Please try again.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [filters, retryCount]);

  function updateUrl(updates, { resetPage = true, replace = false } = {}) {
    const next = { ...filters, ...updates };
    if (resetPage && updates.page === undefined) next.page = 1;
    setSearchParams(queryStringFrom(next), { replace });
  }

  function applyPriceFilters(event) {
    event.preventDefault();
    const validationError = validatePriceInputs(minInput, maxInput);
    setPriceError(validationError);
    if (validationError) return;

    updateUrl({ minPrice: minInput, maxPrice: maxInput });
  }

  function clearFilters() {
    setSearchInput("");
    setMinInput("");
    setMaxInput("");
    setPriceError("");
    setSearchParams(new URLSearchParams());
  }

  const pagination = result.pagination;
  const showingFrom = pagination?.totalItems
    ? (pagination.page - 1) * pagination.limit + 1
    : 0;
  const showingTo = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.totalItems)
    : 0;

  return (
    <div className="space-y-7">
      <section className="rounded-3xl bg-[#eeeaff] px-5 py-7 sm:px-8 sm:py-9">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-violet-700">The campus marketplace</p>
        <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Find your next thing.</h1>
            <p className="mt-2 text-stone-600">Good finds, shared by people right around campus.</p>
          </div>
          <Link to="/register" className="inline-flex w-fit items-center gap-2 rounded-full bg-violet-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-800">
            Got something to sell?
          </Link>
        </div>
      </section>

      <form onSubmit={applyPriceFilters} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,2fr)_1fr_1fr_1fr_1.2fr_auto] lg:items-end">
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor="listing-search" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-stone-500">Search listings</label>
            <div className="relative">
              <input id="listing-search" type="search" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Books, bikes, tech…" className="w-full rounded-xl border border-stone-300 px-3 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
            </div>
          </div>
          <div>
            <label htmlFor="category" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-stone-500">Category</label>
            <select id="category" value={filters.category} onChange={(event) => updateUrl({ category: event.target.value })} className="w-full rounded-xl border border-stone-300 bg-white px-3 py-3 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100">
              {categories.map(([value, label]) => <option key={value || "all"} value={value}>{label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="min-price" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-stone-500">Min price</label>
            <input id="min-price" type="number" min="0" step="0.01" inputMode="decimal" value={minInput} onChange={(event) => setMinInput(event.target.value)} placeholder="$0" className="w-full rounded-xl border border-stone-300 px-3 py-3 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
          </div>
          <div>
            <label htmlFor="max-price" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-stone-500">Max price</label>
            <input id="max-price" type="number" min="0" step="0.01" inputMode="decimal" value={maxInput} onChange={(event) => setMaxInput(event.target.value)} placeholder="Any" className="w-full rounded-xl border border-stone-300 px-3 py-3 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
          </div>
          <div>
            <label htmlFor="sort" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-stone-500">Sort by</label>
            <select id="sort" value={filters.sort} onChange={(event) => updateUrl({ sort: event.target.value })} className="w-full rounded-xl border border-stone-300 bg-white px-3 py-3 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100">
              {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
            <button type="submit" className="flex-1 rounded-xl bg-violet-700 px-4 py-3 font-bold text-white transition hover:bg-violet-800">Apply</button>
            <button type="button" onClick={clearFilters} className="rounded-xl border border-stone-300 px-4 py-3 font-semibold text-stone-600 transition hover:bg-stone-50">Clear</button>
          </div>
        </div>
        {priceError && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{priceError}</p>}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-black">
          {loading ? "Finding good stuff…" : `${pagination?.totalItems || 0} ${pagination?.totalItems === 1 ? "find" : "finds"} to explore`}
        </h2>
        {!loading && pagination?.totalItems > 0 && <p className="text-sm text-stone-500">Showing {showingFrom}–{showingTo}</p>}
      </div>

      {loading ? (
        <LoadingGrid />
      ) : error ? (
        <section role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-red-700">Connection issue</p>
          <h2 className="mt-3 text-xl font-black text-stone-900">We couldn’t reach the listings.</h2>
          <p className="mt-2 text-stone-600">{error}</p>
          <button onClick={() => setRetryCount((count) => count + 1)} className="mt-5 rounded-full bg-red-700 px-5 py-2.5 font-bold text-white hover:bg-red-800">Try again</button>
        </section>
      ) : result.items.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-violet-700">No matches</p>
          <h2 className="mt-4 text-2xl font-black">Nothing here just yet.</h2>
          <p className="mx-auto mt-2 max-w-md text-stone-600">Try another search or clear a filter. Your next great campus find might be one tweak away.</p>
          <button onClick={clearFilters} className="mt-5 rounded-full bg-violet-700 px-5 py-2.5 font-bold text-white hover:bg-violet-800">Clear all filters</button>
        </section>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {result.items.map((item) => <ListingCard key={item._id} item={item} />)}
          </div>
          {pagination?.totalPages > 1 && (
            <nav aria-label="Listing pages" className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateUrl({ page: pagination.page - 1 }, { resetPage: false })}
                className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-3 text-sm font-semibold text-stone-600">Page {pagination.page} of {pagination.totalPages}</span>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => updateUrl({ page: pagination.page + 1 }, { resetPage: false })}
                className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
