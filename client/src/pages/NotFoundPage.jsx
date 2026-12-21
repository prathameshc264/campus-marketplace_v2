import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-stone-200 bg-white p-10 text-center">
      <p className="text-sm font-black uppercase tracking-[0.2em] text-violet-700">404</p>
      <h1 className="mt-4 text-3xl font-black">Looks like this page wandered off.</h1>
      <p className="mt-3 text-stone-600">Let’s get you back to the good finds.</p>
      <Link to="/" className="mt-6 inline-block rounded-full bg-violet-700 px-6 py-3 font-bold text-white hover:bg-violet-800">Back to explore</Link>
    </div>
  );
}
