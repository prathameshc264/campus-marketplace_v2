import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api, { resolveImageUrl } from "../lib/api.js";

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

export default function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedLoaded, setSavedLoaded] = useState(false);
  const [contactingSeller, setContactingSeller] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    api.get(`/items/${id}`, { signal: controller.signal })
      .then(({ data }) => setItem(data.item))
      .catch((requestError) => {
        if (requestError.code !== "ERR_CANCELED") {
          setError(requestError.response?.data?.error || "Could not load this listing.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  const isOwner = user?.id === item?.sellerId?._id || user?.id === item?.sellerId?.id;

  useEffect(() => {
    if (!isAuthenticated || !item || savedLoaded) return;
    let active = true;

    api.get("/users/me/saved", { params: { limit: 50 } })
      .then(({ data }) => {
        if (active) {
          setSaved(data.items.some((entry) => entry.item?._id === item._id));
          setSavedLoaded(true);
        }
      })
      .catch(() => {
        if (active) setSavedLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, item, savedLoaded]);

  async function toggleSaved() {
    setBusy(true);
    setActionError("");
    try {
      if (saved) {
        await api.delete(`/users/me/saved/${item._id}`);
        setSaved(false);
      } else {
        await api.put(`/users/me/saved/${item._id}`);
        setSaved(true);
      }
    } catch (requestError) {
      setActionError(requestError.response?.data?.error || "Could not update saved items.");
    } finally {
      setBusy(false);
    }
  }

  async function contactSeller() {
    setContactingSeller(true);
    setActionError("");
    try {
      const { data } = await api.post(`/messages/items/${item._id}`);
      navigate(`/messages/${data.conversation._id}`);
    } catch (requestError) {
      setActionError(requestError.response?.data?.error || "Could not start a conversation.");
    } finally {
      setContactingSeller(false);
    }
  }

  if (loading || authLoading) {
    return <div className="mx-auto max-w-4xl animate-pulse rounded-3xl bg-white p-8"><div className="h-72 rounded-2xl bg-stone-200" /><div className="mt-6 h-8 w-2/3 rounded bg-stone-200" /><div className="mt-4 h-4 w-1/3 rounded bg-stone-100" /></div>;
  }

  if (error || !item) {
    return (
      <section role="alert" className="mx-auto max-w-xl rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-2xl font-black">We couldn’t find that listing.</h1>
        <p className="mt-2 text-stone-600">{error || "This item may have been removed."}</p>
        <Link to="/items" className="mt-5 inline-block rounded-full bg-violet-700 px-5 py-3 font-bold text-white">Back to listings</Link>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/items" className="mb-5 inline-flex items-center gap-2 font-semibold text-violet-800 hover:underline">← Back to listings</Link>
      <article className="grid overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm lg:grid-cols-2">
        <div className="relative min-h-72 bg-violet-50 sm:min-h-96">
          {item.images?.[0] ? (
            <img src={resolveImageUrl(item.images[0])} alt={item.title} className="h-full min-h-72 w-full object-cover sm:min-h-96" />
          ) : (
            <div className="grid h-full min-h-72 place-items-center text-8xl sm:min-h-96" aria-hidden="true">
              <span className="text-3xl font-black uppercase tracking-[0.2em] text-violet-800">{item.category}</span>
            </div>
          )}
          {item.status === "sold" && <span className="absolute left-5 top-5 rounded-full bg-stone-900 px-4 py-2 text-sm font-black uppercase text-white">Sold</span>}
        </div>
        <div className="flex flex-col p-6 sm:p-9">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-stone-100 px-3 py-1.5 text-sm font-bold">{titleCase(item.category)}</span>
            <span className="rounded-full border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-600">{titleCase(item.condition)}</span>
          </div>
          <h1 className="mt-5 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{item.title}</h1>
          <p className="mt-4 text-3xl font-black text-violet-800">{formatPrice(item.price)}</p>
          <p className="mt-6 whitespace-pre-wrap leading-7 text-stone-600">{item.description}</p>
          <div className="mt-8 rounded-2xl bg-[#f8f7f3] p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-stone-500">Listed by</p>
            <p className="mt-1 font-bold text-stone-900">{item.sellerId?.name || "Campus seller"}</p>
          </div>
          {actionError && <p role="alert" className="mt-4 text-sm text-red-700">{actionError}</p>}
          <div className="mt-auto flex flex-wrap gap-3 pt-7">
            {isOwner ? (
              <>
                <Link to={`/items/${item._id}/edit`} className="rounded-full bg-violet-700 px-5 py-3 font-bold text-white hover:bg-violet-800">Edit listing</Link>
                {item.status !== "sold" && (
                  <button
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      setActionError("");
                      try {
                        const { data } = await api.patch(`/items/${item._id}/sold`);
                        setItem(data.item);
                      } catch (requestError) {
                        setActionError(requestError.response?.data?.error || "Could not mark this listing sold.");
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="rounded-full border border-stone-300 px-5 py-3 font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
                  >
                    {busy ? "Updating…" : "Mark sold"}
                  </button>
                )}
              </>
            ) : item.status !== "sold" ? (
              isAuthenticated ? (
                <>
                  <button onClick={contactSeller} disabled={contactingSeller} className="rounded-full bg-violet-700 px-5 py-3 font-bold text-white hover:bg-violet-800 disabled:opacity-50">
                    {contactingSeller ? "Opening…" : "Contact seller"}
                  </button>
                  <button onClick={toggleSaved} disabled={busy} className="rounded-full border border-stone-300 px-5 py-3 font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-50">
                    {busy ? "Saving…" : saved ? "Saved" : "Save item"}
                  </button>
                </>
              ) : (
                <button onClick={() => navigate("/login", { state: { from: { pathname: `/items/${item._id}` } } })} className="rounded-full bg-violet-700 px-5 py-3 font-bold text-white hover:bg-violet-800">Log in to contact seller</button>
              )
            ) : null}
          </div>
        </div>
      </article>
    </div>
  );
}
