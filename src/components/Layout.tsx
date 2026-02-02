import { NavLink, Outlet } from "react-router-dom";

function TopNav() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white">
            H
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight">HRMS Lite</div>
            <div className="text-xs text-slate-500">Employee & Attendance</div>
          </div>
        </div>
        <nav className="flex items-center gap-2">
          <NavLink
            to="/employees"
            className={({ isActive }) =>
              [
                "rounded-lg px-3 py-2 text-sm font-medium",
                isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
              ].join(" ")
            }
          >
            Employees
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export function Layout() {
  return (
    <div className="min-h-dvh">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-slate-500">
        Built for HRMS Lite assignment.
      </footer>
    </div>
  );
}

