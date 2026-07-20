import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Accounts from "../pages/Accounts";
import Categories from "../pages/Categories";
import Transactions from "../pages/Transactions";
import Summary from "../pages/Summary";
import Dashboard from "../pages/Dashboard";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <div className="flex">
        <Sidebar />
        <main className="flex-1 bg-slate-50 min-h-screen">
          <Routes>
            <Route path="/" element={<Dashboard    />} />
            <Route path="/accounts" element={<Accounts />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/summary" element={<Summary />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}