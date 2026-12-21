import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ListingCard from "../components/ListingCard.jsx";
import api from "../lib/api.js";

export default function SavedItemsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSaved = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/users/me/saved", { params: { limit: 50 }, signal });
      setItems(data.items.map((entry) => entry.item));
    } catch (requestError) {
      if (requestError.code !== "ERR_CANCELED") {
        setError(requestError.response?.data?.error || "Could not load your saved items.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadSaved(controller.signal);
    return () => controller.abort();
  }, [loadSaved]);

  return (
    <div className="space-y-7">
      <header className="rounded-3xl bg-[#eeeaff] p-7 sm:p-9">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-violet-700">Your shortlist</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Saved finds</h1>
        <p className="mt-2 text-stone-600">Keep the good ones close while you decide.</p>
      </header>
      {loading ? (
        <p role="status" className="py-12 text-center text-stone-600">Loading your saved items…</p>
      ) : error ? (
        <section role="alert" className="rounded-2xl bg-red-50 p-6 text-center">
          <p className="text-red-700">{error}</p>
          <button onClick={() => loadSaved()} className="mt-4 rounded-full bg-red-700 px-5 py-2.5 font-bold text-white">Try again</button>
        </section>
      ) : items.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-violet-700">Saved list</p>
          <h2 className="mt-4 text-2xl font-black">Your shortlist is ready.</h2>
          <p className="mt-2 text-stone-600">Save a listing you like and it’ll show up here.</p>
          <Link to="/items" className="mt-5 inline-block rounded-full bg-violet-700 px-5 py-3 font-bold text-white">Explore listings</Link>
        </section>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <ListingCard
              key={item._id}
              item={item}
              initiallySaved
              onSavedChange={(saved) => {
                if (!saved) setItems((current) => current.filter((entry) => entry._id !== item._id));
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
