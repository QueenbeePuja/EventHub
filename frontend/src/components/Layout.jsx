import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Layout({ children }) {
  const { user, logout } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `rounded-xl px-4 py-2 text-sm font-semibold transition ${
      isActive
        ? "bg-[#3368A0] text-white shadow-md shadow-[#3368A0]/20"
        : "text-[#634d70] hover:bg-white/70"
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f3eafa] via-[#fbeff4] to-[#fff4ec] text-[#30243c]">
      <header className="sticky top-0 z-20 border-b border-white/40 bg-gradient-to-r from-[#9FA1FF]/65 via-[#B5BAFF]/60 via-[#AEE2FF]/55 to-[#D9F9DF]/65 backdrop-blur-xl">
        <nav className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          {/* Brand */}
          <Link
            to="/"
            className="text-2xl font-extrabold tracking-tight text-[#46335e]"
          >
            EventHub<span className="text-[#a77bd4]">.</span>
          </Link>

          {/* Main navigation */}
          <div className="ml-16 flex items-center gap-2">
            <NavLink to="/" end className={navLinkClass}>
              Events
            </NavLink>

            <NavLink to="/bookings" className={navLinkClass}>
              My Bookings
            </NavLink>

            {user.role === "admin" && (
              <NavLink to="/admin" className={navLinkClass}>
                Manage Events
              </NavLink>
            )}
          </div>

          {/* User section */}
          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold uppercase tracking-wide text-[#46335e]">
                {user.name}
              </p>

              {user.role === "admin" && (
                <span className="text-xs font-semibold text-amber-700">
                  Admin
                </span>
              )}
            </div>

            <button
              onClick={logout}
              className="rounded-xl border border-[#e7dfea] bg-white/80 px-4 py-2 text-sm font-semibold text-[#4c2365] transition hover:bg-[#f5edfa]"
            >
              Log out
            </button>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
