import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { resolveImageUrl } from "../lib/api.js";

export default function MyListingsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyItem, setBusyItem] = useState("");

  const loadItems = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/items/mine", { params: { limit: 50 }, signal });
      setItems(data.items);
    } catch (requestError) {
      if (requestError.code !== "ERR_CANCELED") {
        setError(requestError.response?.data?.error || "Could not load your listings.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadItems(controller.signal);
    return () => controller.abort();
  }, [loadItems]);

  async function markSold(itemId) {
    setBusyItem(itemId);
    setActionError("");
    try {
      const { data } = await api.patch(`/items/${itemId}/sold`);
      setItems((current) => current.map((item) => item._id === itemId ? data.item : item));
    } catch (requestError) {
      setActionError(requestError.response?.data?.error || "Could not mark this item sold.");
    } finally {
      setBusyItem("");
    }
  }

  async function deleteItem(item) {
    if (!window.confirm(`Delete “${item.title}”? This can’t be undone.`)) return;

    setBusyItem(item._id);
    setActionError("");
    try {
      await api.delete(`/items/${item._id}`);
      setItems((current) => current.filter((entry) => entry._id !== item._id));
    } catch (requestError) {
      setActionError(requestError.response?.data?.error || "Could not delete this listing.");
    } finally {
      setBusyItem("");
    }
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-4 rounded-3xl bg-[#eeeaff] p-7 sm:flex-row sm:items-end sm:p-9">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-violet-700">Your seller space</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">My listings</h1>
          <p className="mt-2 text-stone-600">Keep your posts fresh and let people know when something sells.</p>
        </div>
        <Link to="/sell" className="inline-flex w-fit rounded-full bg-violet-700 px-5 py-3 font-bold text-white hover:bg-violet-800">+ New listing</Link>
      </header>

      {actionError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p>}
      {loading ? (
        <p role="status" className="py-12 text-center text-stone-600">Loading your listings…</p>
      ) : error ? (
        <section role="alert" className="rounded-2xl bg-red-50 p-6 text-center">
          <p className="text-red-700">{error}</p>
          <button onClick={() => loadItems()} className="mt-4 rounded-full bg-red-700 px-5 py-2.5 font-bold text-white">Try again</button>
        </section>
      ) : items.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-violet-700">Your seller space</p>
          <h2 className="mt-4 text-2xl font-black">Your first listing starts here.</h2>
          <p className="mt-2 text-stone-600">Give a good item a new home on campus.</p>
          <Link to="/sell" className="mt-5 inline-block rounded-full bg-violet-700 px-5 py-3 font-bold text-white">Create a listing</Link>
        </section>
      ) : (
        <div className="space-y-5">
          {items.map((item) => (
            <article key={item._id} className="grid gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:grid-cols-[180px_1fr]">
              <Link to={`/items/${item._id}`} className="block overflow-hidden rounded-xl sm:row-span-2">
                <div className="grid aspect-[4/3] place-items-center bg-violet-50 text-xl font-black uppercase tracking-[0.2em] text-violet-800">
                  {item.images?.[0]
                    ? <img src={resolveImageUrl(item.images[0])} alt="" className="h-full w-full object-cover" />
                    : item.category}
                </div>
              </Link>
              <div className="flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-black">{item.title}</h2>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${item.status === "sold" ? "bg-stone-200 text-stone-700" : "bg-emerald-100 text-emerald-800"}`}>
                    {item.status === "sold" ? "Sold" : "Active"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-stone-600">Manage this post and keep its status up to date.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/items/${item._id}/edit`} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-bold text-stone-700 hover:bg-stone-50">Edit</Link>
                {item.status !== "sold" && (
                  <button disabled={busyItem === item._id} onClick={() => markSold(item._id)} className="rounded-full bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50">
                    {busyItem === item._id ? "Updating…" : "Mark sold"}
                  </button>
                )}
                <button disabled={busyItem === item._id} onClick={() => deleteItem(item)} className="rounded-full border border-red-200 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50">Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
