import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Layout({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="border-b border-white/10 bg-slate-950/60">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-bold text-indigo-300">
            EventHub
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-slate-300">
              {user.name}
              {user.role === "admin" && (
                <span className="ml-2 rounded bg-amber-400/20 px-2 py-0.5 text-xs text-amber-300">
                  admin
                </span>
              )}
            </span>
            <button
              onClick={logout}
              className="rounded-lg px-3 py-1 text-slate-300 ring-1 ring-white/10 hover:bg-white/10"
            >
              Log out
            </button>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
