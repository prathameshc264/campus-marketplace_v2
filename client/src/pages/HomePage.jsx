import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const highlights = [
  { monogram: "B", name: "Books", note: "Pass it on" },
  { monogram: "C", name: "Cycles", note: "Find your ride" },
  { monogram: "L", name: "Laptops", note: "Study smarter" },
  { monogram: "E", name: "Electronics", note: "Little upgrades" },
  { monogram: "N", name: "Calculators", note: "Exam ready" },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-[2rem] bg-[#eeeaff] px-6 py-12 sm:px-12 sm:py-16">
        <div className="absolute -right-12 -top-20 size-64 rounded-full bg-[#d8d0ff] opacity-70 blur-2xl" />
        <div className="relative max-w-2xl">
          <p className="mb-4 inline-flex rounded-full border border-violet-200 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-violet-800">Your campus, secondhand first</p>
          <h1 className="text-4xl font-black leading-[1.05] tracking-tight text-stone-900 sm:text-6xl">Great finds.<br /><span className="text-violet-700">Right down the hall.</span></h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-stone-600 sm:text-lg">Buy, sell, and pass things along with the people who share your campus.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/items" className="rounded-full bg-violet-700 px-6 py-3 font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-800">Explore categories <span aria-hidden="true">↓</span></Link>
            <Link to={isAuthenticated ? "/sell" : "/register"} className="rounded-full border border-stone-300 bg-white px-6 py-3 font-bold text-stone-800 transition hover:-translate-y-0.5 hover:border-stone-400">List an item</Link>
          </div>
        </div>
        <div className="relative mt-10 flex gap-3 sm:absolute sm:bottom-10 sm:right-10 sm:mt-0">
          <div className="rotate-[-7deg] rounded-2xl border border-white bg-white p-3 shadow-xl">
            <div className="grid size-24 place-items-center rounded-xl bg-[#fff1c8] text-2xl font-black tracking-[0.2em] text-amber-950">READ</div>
            <p className="mt-2 text-xs font-bold">Next semester, sorted</p>
          </div>
          <div className="mt-5 rotate-[6deg] rounded-2xl border border-white bg-white p-3 shadow-xl">
            <div className="grid size-24 place-items-center rounded-xl bg-[#dff5e7] text-2xl font-black tracking-[0.2em] text-emerald-950">RIDE</div>
            <p className="mt-2 text-xs font-bold">Your new campus ride</p>
          </div>
        </div>
      </section>

      <section id="categories">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-violet-700">The good stuff</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Find your next thing</h2>
          </div>
          <span className="hidden text-sm text-stone-500 sm:block">Small finds, big semester energy.</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {highlights.map((category, index) => (
            <Link key={category.name} to={`/items?category=${category.name.toLowerCase()}`} className={`group rounded-2xl border border-stone-200 p-5 transition hover:-translate-y-1 hover:shadow-lg ${index % 2 === 0 ? "bg-white" : "bg-[#f1efff]"}`}>
              <span className="grid size-12 place-items-center rounded-2xl bg-white text-lg font-black text-violet-800 shadow-sm">{category.monogram}</span>
              <h3 className="mt-5 font-extrabold">{category.name}</h3>
              <p className="mt-1 text-sm text-stone-500">{category.note}</p>
              <span className="mt-4 inline-block text-violet-700 transition group-hover:underline">Browse category</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-[#24231f] p-7 text-white sm:flex-row sm:items-center sm:p-9">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-violet-300">A little campus magic</p>
          <h2 className="mt-2 text-2xl font-black">Your unused stuff is someone else’s great find.</h2>
          <p className="mt-2 text-stone-300">Give it a second life and make someone’s day.</p>
        </div>
        <Link to={isAuthenticated ? "/sell" : "/register"} className="shrink-0 rounded-full bg-white px-6 py-3 font-bold text-stone-900 transition hover:bg-violet-100">Start selling</Link>
      </section>
    </div>
  );
}
