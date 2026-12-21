import { useEffect, useState } from "react";
import api, { resolveImageUrl } from "../lib/api.js";

const categories = ["books", "cycles", "laptops", "electronics", "calculators"];
const conditions = ["new", "like-new", "good", "fair"];

function initialValues(item) {
  return {
    title: item?.title || "",
    description: item?.description || "",
    price: item ? String(item.price) : "",
    category: item?.category || "",
    condition: item?.condition || "",
    images: item?.images?.join("\n") || "",
  };
}

function parseImages(value) {
  return value
    .split(/\n|,/)
    .map((url) => url.trim())
    .filter(Boolean);
}

function isUploadedImagePath(value) {
  return /^\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$/i.test(value);
}

function validate(values, selectedFiles) {
  const imageUrls = parseImages(values.images);
  if (imageUrls.length + selectedFiles.length > 5) return "Add no more than five images in total.";
  if (imageUrls.some((url) => {
    if (isUploadedImagePath(url)) return false;
    try {
      return new URL(url).protocol !== "https:";
    } catch {
      return true;
    }
  })) return "Image links must use HTTPS.";

  return "";
}

export default function ListingForm({ item, onSubmit, submitLabel }) {
  const [values, setValues] = useState(() => initialValues(item));
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const previews = selectedFiles.map((file) => URL.createObjectURL(file));
    setPreviewUrls(previews);
    return () => previews.forEach((url) => URL.revokeObjectURL(url));
  }, [selectedFiles]);

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validate(values, selectedFiles);
    setError(validationError);
    if (validationError) return;

    setSubmitting(true);
    try {
      let uploadedImages = [];
      if (selectedFiles.length) {
        const formData = new FormData();
        selectedFiles.forEach((file) => formData.append("images", file));
        const { data } = await api.post("/items/images", formData, {
          headers: { "Content-Type": "multipart/form-data" },
          timeout: 60000,
        });
        uploadedImages = data.images;
      }

      const payload = {
        title: values.title.trim(),
        description: values.description.trim(),
        price: Number(values.price),
        category: values.category,
        condition: values.condition,
        images: [...parseImages(values.images), ...uploadedImages],
      };
      await onSubmit(payload);
    } catch (requestError) {
      setError(requestError.message || "Could not save your listing.");
    } finally {
      setSubmitting(false);
    }
  }

  const fieldClass = "w-full rounded-xl border border-stone-300 bg-white px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100";

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
      <div>
        <label htmlFor="listing-title" className="mb-2 block text-sm font-bold">Title</label>
        <input id="listing-title" required minLength={1} maxLength={120} value={values.title} onChange={(event) => update("title", event.target.value)} className={fieldClass} placeholder="What are you selling?" />
      </div>
      <div>
        <label htmlFor="listing-description" className="mb-2 block text-sm font-bold">Description</label>
        <textarea id="listing-description" required minLength={1} maxLength={2000} rows={5} value={values.description} onChange={(event) => update("description", event.target.value)} className={fieldClass} placeholder="Share the details someone would want to know…" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="listing-price" className="mb-2 block text-sm font-bold">Price (₹)</label>
          <input id="listing-price" required type="number" min="0" step="0.01" inputMode="decimal" value={values.price} onChange={(event) => update("price", event.target.value)} className={fieldClass} placeholder="0.00" />
        </div>
        <div>
          <label htmlFor="listing-category" className="mb-2 block text-sm font-bold">Category</label>
          <select id="listing-category" required value={values.category} onChange={(event) => update("category", event.target.value)} className={fieldClass}>
            <option value="" disabled>Choose a category</option>
            {categories.map((category) => <option key={category} value={category}>{category[0].toUpperCase() + category.slice(1)}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="listing-condition" className="mb-2 block text-sm font-bold">Condition</label>
          <select id="listing-condition" required value={values.condition} onChange={(event) => update("condition", event.target.value)} className={fieldClass}>
            <option value="" disabled>Choose condition</option>
            {conditions.map((condition) => <option key={condition} value={condition}>{condition.replace("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="listing-photo-files" className="mb-2 block text-sm font-bold">Upload photos <span className="font-normal text-stone-500">(optional, up to 5)</span></label>
        <input
          id="listing-photo-files"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(event) => {
            const files = Array.from(event.target.files || []);
            event.target.value = "";
            const currentImages = parseImages(values.images);
            if (currentImages.length + selectedFiles.length + files.length > 5) {
              setError("Add no more than five images in total.");
              return;
            }
            if (files.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
              setError("Choose JPEG, PNG, or WebP image files.");
              return;
            }
            if (files.some((file) => file.size > 5 * 1024 * 1024)) {
              setError("Each image must be 5 MB or smaller.");
              return;
            }
            setError("");
            setSelectedFiles((current) => [...current, ...files]);
          }}
          className={`${fieldClass} file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:px-4 file:py-2 file:font-bold file:text-violet-800`}
          aria-describedby="listing-photo-help"
        />
        <p id="listing-photo-help" className="mt-2 text-xs text-stone-500">JPEG, PNG, or WebP; up to 5 MB each. Photos are uploaded when you save.</p>
        {(parseImages(values.images).length > 0 || selectedFiles.length > 0) && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {parseImages(values.images).map((image, index) => (
              <div key={`${image}-${index}`} className="overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
                <img src={resolveImageUrl(image)} alt={`Listing photo ${index + 1}`} className="aspect-square w-full object-cover" />
                <div className="flex items-center justify-between gap-2 px-2 py-2">
                  <p className="truncate text-xs text-stone-500">Saved photo {index + 1}</p>
                  <button
                    type="button"
                    onClick={() => update("images", parseImages(values.images).filter((_, imageIndex) => imageIndex !== index).join("\n"))}
                    className="shrink-0 text-xs font-bold text-red-700 hover:underline"
                    aria-label={`Remove saved photo ${index + 1}`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            {selectedFiles.map((file, index) => (
              <div key={`${file.name}-${file.lastModified}-${index}`} className="overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
                <img src={previewUrls[index]} alt={`New listing photo ${index + 1}`} className="aspect-square w-full object-cover" />
                <div className="flex items-center justify-between gap-2 px-2 py-2">
                  <p className="truncate text-xs text-stone-600">{file.name}</p>
                  <button type="button" onClick={() => setSelectedFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))} className="shrink-0 text-xs font-bold text-red-700 hover:underline" aria-label={`Remove ${file.name}`}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
        <label htmlFor="listing-image-links" className="mb-2 mt-5 block text-sm font-bold">Or use HTTPS image links</label>
        <textarea id="listing-image-links" rows={2} value={values.images} onChange={(event) => update("images", event.target.value)} className={fieldClass} placeholder={"https://example.com/photo.jpg\nOne link per line"} />
        <p className="mt-2 text-xs text-stone-500">You can combine uploaded photos and existing secure image links, up to five total.</p>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <button disabled={submitting} className="w-full rounded-xl bg-violet-700 px-5 py-3.5 font-bold text-white transition hover:bg-violet-800 disabled:cursor-wait disabled:opacity-60 sm:w-auto">
        {submitting ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
