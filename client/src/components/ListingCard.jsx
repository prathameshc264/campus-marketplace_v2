import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api, { resolveImageUrl } from "../lib/api.js";

const categoryDetails = {
  books: { label: "BOOKS", color: "bg-amber-100 text-amber-950" },
  cycles: { label: "CYCLE", color: "bg-emerald-100 text-emerald-950" },
  laptops: { label: "TECH", color: "bg-sky-100 text-sky-950" },
  electronics: { label: "GEAR", color: "bg-violet-100 text-violet-950" },
  calculators: { label: "TOOLS", color: "bg-rose-100 text-rose-950" },
};

function formatPrice(price) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

function titleCase(value = "") {
  return value
    .split(/[-\s]/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

export default function ListingCard({ item, initiallySaved = false, onSavedChange }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [isSaved, setIsSaved] = useState(initiallySaved);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveError, setSaveError] = useState("");
  const { isAuthenticated, isLoading } = useAuth();
  const category = categoryDetails[item.category] || { label: "CAMPUS", color: "bg-violet-100 text-violet-950" };
  const image = !imageFailed && item.images?.[0];
  const sold = item.status === "sold";

  async function toggleSaved(event) {
    event.preventDefault();
    event.stopPropagation();
    setSaveBusy(true);
    setSaveError("");

    try {
      if (isSaved) {
        await api.delete(`/users/me/saved/${item._id}`);
        setIsSaved(false);
        onSavedChange?.(false);
      } else {
        await api.put(`/users/me/saved/${item._id}`);
        setIsSaved(true);
        onSavedChange?.(true);
      }
    } catch (error) {
      setSaveError(error.response?.data?.error || "Could not update saved items.");
    } finally {
      setSaveBusy(false);
    }
  }

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-white transition duration-200 hover:-translate-y-1 hover:border-stone-300 hover:shadow-lg">
      {isAuthenticated && !isLoading && !sold && (
        <button
          type="button"
          onClick={toggleSaved}
          disabled={saveBusy}
          aria-label={isSaved ? "Remove from saved items" : "Save item"}
          aria-pressed={isSaved}
          className="absolute right-3 top-3 z-[1] grid min-h-10 place-items-center rounded-full bg-white/95 px-3 text-xs font-bold text-violet-700 shadow transition hover:scale-105 disabled:opacity-50"
        >
          {isSaved ? "Saved" : "Save"}
        </button>
      )}
      <Link to={`/items/${item._id}`} className="block focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-violet-400">
      <div className={`relative aspect-[4/3] overflow-hidden ${category.color}`}>
        {image ? (
          <img
            src={resolveImageUrl(image)}
            alt={item.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className={`grid h-full place-items-center text-2xl font-black tracking-[0.2em] ${category.color}`} aria-hidden="true">
            {category.label}
          </div>
        )}
        {sold && (
          <span className="absolute left-3 top-3 rounded-full bg-stone-900/90 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white">
            Sold
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="line-clamp-2 min-h-12 font-bold leading-6 text-stone-900">{item.title}</h2>
          <span className="shrink-0 rounded-lg bg-violet-50 px-2.5 py-1 text-sm font-black text-violet-800">
            {formatPrice(item.price)}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-stone-100 px-3 py-1.5 font-bold text-stone-700">
            {titleCase(item.category)}
          </span>
          <span className="rounded-full border border-stone-200 px-3 py-1.5 font-medium text-stone-600">
            {titleCase(item.condition)}
          </span>
        </div>
      </div>
      </Link>
      {saveError && <p role="alert" className="px-4 pb-3 text-xs text-red-700">{saveError}</p>}
    </article>
  );
}
