import { Github, Linkedin, Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-900 transition-colors duration-200 mt-auto py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">

        {/* System Status / Copyright */}
        <div className="text-zinc-500 dark:text-zinc-400 text-xs text-center md:text-left flex flex-col sm:flex-row items-center gap-2">
          <span>&copy; {new Date().getFullYear()} ExpenseTracker. All rights reserved.</span>
          <span className="hidden sm:inline text-zinc-300 dark:text-zinc-800">|</span>
          <span className="inline-flex items-center gap-1">
            <Shield className="w-3.5 h-3.5 text-emerald-500" />
            System Secure (AES-256)
          </span>
        </div>

        {/* Links */}
        <div className="flex gap-4">
          <a
            href="https://github.com/ay-tech89"
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="GitHub"
          >
            <Github className="w-4 h-4" />
          </a>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 rounded text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="LinkedIn"
          >
            <Linkedin className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
