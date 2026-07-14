import { useState } from "react";
import { useStore } from "../store/useStore";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, User as UserIcon, Loader2, ArrowRight } from "lucide-react";
import { playClick } from "../utils/sound";

export default function Auth() {
  const { login, registerUser, isLoading } = useStore();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    if (!isLogin && !name.trim()) {
      newErrors.name = "Name is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();

    if (!validate()) return;

    let success = false;
    if (isLogin) {
      success = await login(email, password);
    } else {
      success = await registerUser(email, password, name);
    }

    if (success) {
      navigate("/");
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 animate-fade-in text-zinc-900 dark:text-zinc-50">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-md p-8 space-y-6">
        
        {/* Toggle Title */}
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
            {isLogin ? "Sign in to ExpenseTrackerPro" : "Create your account"}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {isLogin
              ? "Gain secure access to synchronize transactions to the cloud."
              : "Register to begin tracking budgets and goals across devices."}
          </p>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 gap-2 bg-zinc-100 dark:bg-zinc-800/50 p-1 rounded-lg text-sm">
          <button
            onClick={() => {
              playClick();
              setIsLogin(true);
              setErrors({});
            }}
            className={`py-1.5 font-semibold rounded-md transition-colors ${
              isLogin
                ? "bg-white text-brand-650 shadow-sm dark:bg-zinc-900 dark:text-brand-400"
                : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"
            }`}
          >
            Log In
          </button>
          <button
            onClick={() => {
              playClick();
              setIsLogin(false);
              setErrors({});
            }}
            className={`py-1.5 font-semibold rounded-md transition-colors ${
              !isLogin
                ? "bg-white text-brand-650 shadow-sm dark:bg-zinc-900 dark:text-brand-400"
                : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Name (for sign up) */}
          {!isLogin && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  id="auth-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className={`w-full text-sm pl-10 pr-4 py-2.5 rounded-lg border bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:ring-2 transition-all ${
                    errors.name
                      ? "border-rose-300 focus:ring-rose-200 dark:border-rose-900/50"
                      : "border-zinc-200 dark:border-zinc-800 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-950/30"
                  }`}
                />
              </div>
              {errors.name && (
                <span className="text-xs text-rose-600 dark:text-rose-400 mt-1 block">
                  {errors.name}
                </span>
              )}
            </div>
          )}

          {/* Email */}
          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="email"
                id="auth-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={`w-full text-sm pl-10 pr-4 py-2.5 rounded-lg border bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:ring-2 transition-all ${
                  errors.email
                    ? "border-rose-300 focus:ring-rose-200 dark:border-rose-900/50"
                    : "border-zinc-200 dark:border-zinc-800 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-950/30"
                }`}
              />
            </div>
            {errors.email && (
              <span className="text-xs text-rose-600 dark:text-rose-400 mt-1 block">
                {errors.email}
              </span>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="auth-pass" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="password"
                id="auth-pass"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                className={`w-full text-sm pl-10 pr-4 py-2.5 rounded-lg border bg-zinc-50/50 dark:bg-zinc-950/20 focus:outline-none focus:ring-2 transition-all ${
                  errors.password
                    ? "border-rose-300 focus:ring-rose-200 dark:border-rose-900/50"
                    : "border-zinc-200 dark:border-zinc-800 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-950/30"
                }`}
              />
            </div>
            {errors.password && (
              <span className="text-xs text-rose-600 dark:text-rose-400 mt-1 block">
                {errors.password}
              </span>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-lg text-sm shadow transition-colors disabled:opacity-75 pt-3"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                {isLogin ? "Sign In" : "Sign Up"}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Guest Link / Notice */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                playClick();
                navigate("/");
              }}
              className="text-xs text-zinc-400 dark:text-zinc-500 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
            >
              Continue in Guest Mode &rarr;
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
