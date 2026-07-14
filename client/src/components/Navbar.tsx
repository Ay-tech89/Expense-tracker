import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useStore } from "../store/useStore";
import { Sun, Moon, LogOut, Menu, X, PiggyBank, Wallet, Landmark, Target } from "lucide-react";
import { playClick } from "../utils/sound";

export default function Navbar() {
  const { isAuthenticated, user, logout, theme, toggleTheme } = useStore();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: "Dashboard", path: "/", icon: Wallet },
    { name: "Transactions", path: "/transactions", icon: Landmark },
    { name: "Budgets", path: "/budgets", icon: PiggyBank },
    { name: "Savings Goals", path: "/goals", icon: Target },
  ];

  const handleLinkClick = () => {
    playClick();
    setIsOpen(false);
  };

  return (
    <nav className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-40 w-full transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" onClick={handleLinkClick} className="flex items-center gap-2">
              <div className="bg-brand-600 text-white p-2 rounded-lg shadow-sm">
                <Wallet className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight text-zinc-900 dark:text-white">
                ExpenseTracker
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:ml-8 md:flex md:space-x-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={handleLinkClick}
                    className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive
                      ? "text-brand-600 bg-brand-50/50 dark:text-brand-400 dark:bg-brand-950/20"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
                      }`}
                  >
                    <item.icon className="w-4 h-4 mr-2" />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark Mode Toggle */}
            <button
              onClick={() => {
                playClick();
                toggleTheme();
              }}
              className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    {user?.name}
                  </p>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                    Cloud Connected
                  </p>
                </div>
                <button
                  onClick={() => {
                    playClick();
                    logout();
                  }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors text-zinc-700 dark:text-zinc-300"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={handleLinkClick}
                className="hidden md:inline-flex items-center px-4 py-2 text-xs font-medium text-white bg-brand-600 hover:bg-brand-700 rounded-md shadow-sm transition-colors"
              >
                Sign In
              </Link>
            )}

            {/* Mobile menu button */}
            <div className="flex items-center md:hidden">
              <button
                onClick={() => {
                  playClick();
                  setIsOpen(!isOpen);
                }}
                className="inline-flex items-center justify-center p-2 rounded-md text-zinc-400 hover:text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:outline-none"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2 pt-2 pb-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={handleLinkClick}
                className={`flex items-center px-3 py-2.5 rounded-md text-base font-medium transition-colors ${isActive
                  ? "text-brand-600 bg-brand-50/50 dark:text-brand-400 dark:bg-brand-950/20"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
                  }`}
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.name}
              </Link>
            );
          })}

          <div className="border-t border-zinc-200 dark:border-zinc-800 my-4 pt-4 px-3">
            {isAuthenticated ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    {user?.name}
                  </p>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                    Cloud Connected
                  </p>
                </div>
                <button
                  onClick={() => {
                    playClick();
                    logout();
                    setIsOpen(false);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors text-zinc-700 dark:text-zinc-300"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={handleLinkClick}
                className="w-full text-center block px-4 py-2.5 text-base font-medium text-white bg-brand-600 hover:bg-brand-700 rounded-md shadow-sm transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
