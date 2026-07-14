import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useStore } from "./store/useStore";
import Navbar from "./components/Navbar";
import Banner from "./components/Banner";
import Footer from "./components/Footer";
import Toast from "./components/Toast";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Budgets from "./pages/Budgets";
import Goals from "./pages/Goals";
import Auth from "./pages/Auth";

export default function App() {
  const { checkAuth, theme } = useStore();

  useEffect(() => {
    // Initialize Auth state (checks token validity, falls back to Guest mode)
    checkAuth();

    // Initialize Theme class
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [checkAuth, theme]);

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-[#fafafa] text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-200">
        <Banner />
        <Navbar />
        
        {/* Main Content Area */}
        <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/auth" element={<Auth />} />
          </Routes>
        </main>
        
        <Footer />
        <Toast />
      </div>
    </Router>
  );
}
