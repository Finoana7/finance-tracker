import { NavLink } from "react-router-dom";
import { LayoutDashboard, Wallet, Tag, ArrowLeftRight, PieChart } from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/accounts", label: "Accounts", icon: Wallet },
  { to: "/categories", label: "Categories", icon: Tag },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/summary", label: "Summary", icon: PieChart },
];

export default function Sidebar() {
  return (
    <nav className="w-64 bg-slate-900 text-slate-300 h-screen p-5 flex flex-col gap-1 sticky top-0">
      <div className="flex items-center gap-2 mb-8 px-2">
        <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center font-bold text-white text-sm">
          F
        </div>
        <h1 className="text-white font-semibold text-lg">Finance Tracker</h1>
      </div>

      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? "bg-indigo-500/10 text-indigo-400"
                : "hover:bg-slate-800 hover:text-white"
            }`
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}