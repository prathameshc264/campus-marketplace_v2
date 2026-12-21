import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ListingForm from "../components/ListingForm.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../lib/api.js";

export default function ListingEditorPage({ mode }) {
  const isEditing = mode === "edit";
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(isEditing);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditing || authLoading) return undefined;

    const controller = new AbortController();
    api.get(`/items/${id}`, { signal: controller.signal })
      .then(({ data }) => {
        const ownerId = data.item.sellerId?._id || data.item.sellerId?.id;
        if (ownerId !== user?.id) {
          setError("Only the seller can edit this listing.");
          return;
        }
        setItem(data.item);
      })
      .catch((requestError) => {
        if (requestError.code !== "ERR_CANCELED") {
          setError(requestError.response?.data?.error || "Could not load this listing.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [authLoading, id, isEditing, user?.id]);

  async function submitListing(payload) {
    if (isEditing) {
      await api.patch(`/items/${id}`, payload);
      navigate(`/items/${id}`, { replace: true });
    } else {
      const { data } = await api.post("/items", payload);
      navigate(`/items/${data.item._id}`, { replace: true });
    }
  }

  if (loading || authLoading) {
    return <p role="status" className="py-16 text-center text-stone-600">Getting your listing ready…</p>;
  }

  if (error || (isEditing && !item)) {
    return (
      <section role="alert" className="mx-auto max-w-xl rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-2xl font-black">We can’t open this listing.</h1>
        <p className="mt-2 text-stone-600">{error || "Listing not found."}</p>
        <Link to="/my-listings" className="mt-5 inline-block rounded-full bg-violet-700 px-5 py-3 font-bold text-white">Back to my listings</Link>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="rounded-3xl bg-[#eeeaff] p-7 sm:p-9">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-violet-700">{isEditing ? "Make it shine" : "Give it a new home"}</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">{isEditing ? "Edit your listing" : "Create a listing"}</h1>
        <p className="mt-2 text-stone-600">Clear details help the right campus neighbor find it.</p>
      </header>
      <ListingForm item={item} onSubmit={submitListing} submitLabel={isEditing ? "Save changes" : "Post listing"} />
      <p className="text-center text-sm text-stone-500">Need to cancel? <Link to={isEditing ? `/items/${id}` : "/my-listings"} className="font-bold text-violet-700 hover:underline">Go back</Link></p>
    </div>
  );
}
