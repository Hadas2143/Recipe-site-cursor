import React from "react";
import { Link } from "react-router-dom";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white font-bold">
              R
            </span>
            <span className="text-lg font-semibold tracking-tight">Recipe</span>
          </Link>
          <div className="text-sm text-slate-600 hidden sm:block">
            Find something delicious.
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}

