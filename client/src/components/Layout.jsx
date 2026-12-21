import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const linkStyle = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? "bg-violet-100 text-violet-800" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"}`;

export default function Layout() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-stone-200/80 bg-[#f8f7f3]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-black tracking-tight text-stone-900">
            <span className="grid size-9 place-items-center rounded-xl bg-violet-600 text-lg text-white">c</span>
            <span>campus<span className="text-violet-700">market</span></span>
          </Link>
          <nav className="flex max-w-[65vw] items-center gap-1 overflow-x-auto whitespace-nowrap sm:max-w-none">
            <NavLink to="/" end className={linkStyle}>Explore</NavLink>
            {isAuthenticated ? (
              <>
                <span className="hidden px-2 text-sm text-stone-500 sm:inline">Hi, {user.name.split(" ")[0]}</span>
                <NavLink to="/sell" className={linkStyle}>Sell</NavLink>
                <NavLink to="/saved" className={linkStyle}>Saved</NavLink>
                <NavLink to="/messages" className={linkStyle}>Messages</NavLink>
                <NavLink to="/my-listings" className={linkStyle}>My listings</NavLink>
                <button onClick={logout} className="rounded-full px-4 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100">Log out</button>
              </>
            ) : (
              <NavLink to="/login" className={linkStyle}>Log in</NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <Outlet />
      </main>
      <footer className="border-t border-stone-200 px-4 py-6 text-center text-sm text-stone-500">
        Good finds, good neighbors. Made for campus life.
      </footer>
    </div>
  );
}
