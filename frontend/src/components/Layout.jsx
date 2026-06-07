import { Link, NavLink, Outlet } from "react-router-dom";

function linkClass({ isActive }) {
  return [
    "rounded-md px-2 py-1 transition-colors",
    isActive
      ? "bg-indigo-50 text-indigo-700"
      : "text-slate-600 hover:text-slate-900",
  ].join(" ");
}

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link
            to="/"
            className="text-lg font-semibold tracking-tight text-slate-900"
          >
            Smart India Trip Planner
          </Link>
          <nav className="flex gap-4 text-sm font-medium">
            <NavLink to="/" className={linkClass} end>
              Home
            </NavLink>
            <NavLink to="/dashboard" className={linkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/history" className={linkClass}>
              History
            </NavLink>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
