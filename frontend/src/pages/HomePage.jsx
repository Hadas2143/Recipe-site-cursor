import React, { useEffect, useMemo, useState } from "react";
import RecipeCard from "../components/RecipeCard.jsx";
import { fetchCategories, fetchRecipes } from "../api.js";

const ALL_KEY = "All";

function SearchBar({ query, onChange }) {
  return (
    <div className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 shadow-sm">
      <div className="text-brand-600 font-semibold">Search</div>
      <input
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Try “chicken”, “pasta”, or “avocado”…"
        className="w-full bg-transparent outline-none text-slate-900 placeholder:text-slate-400"
      />
    </div>
  );
}

export default function HomePage() {
  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([ALL_KEY]);
  const [activeCategory, setActiveCategory] = useState(ALL_KEY);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [cats, list] = await Promise.all([fetchCategories(), fetchRecipes(null)]);
        if (!mounted) return;
        setCategories([ALL_KEY, ...(cats || [])]);
        setRecipes(list || []);
      } catch (e) {
        if (!mounted) return;
        setError(e?.message || "Failed to load recipes.");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (recipes || []).filter((r) => {
      const matchesCategory =
        activeCategory === ALL_KEY ? true : r.category === activeCategory;
      const matchesQuery = q
        ? (r.title || "").toLowerCase().includes(q) ||
          (r.category || "").toLowerCase().includes(q)
        : true;
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query, recipes]);

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/15 via-sky-500/10 to-emerald-500/10" />
        <div className="relative mx-auto max-w-6xl px-4 pb-6 pt-10 sm:pb-10 sm:pt-14">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Cook up something amazing
            </h1>
            <p className="mt-3 text-slate-600">
              Browse recipes, filter by category, and open each recipe for ingredients and step-by-step instructions.
            </p>
          </div>

          <div className="mt-6">
            <SearchBar query={query} onChange={setQuery} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14 pt-8">
        <div className="flex gap-8">
          <aside className="hidden w-64 shrink-0 md:block">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Categories
              </div>
              <nav className="space-y-1">
                {categories.map((cat) => {
                  const active = cat === activeCategory;
                  return (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={[
                        "w-full rounded-xl px-3 py-2 text-left text-sm transition",
                        active
                          ? "bg-brand-500 text-white shadow"
                          : "bg-white text-slate-700 hover:bg-slate-50 border border-transparent",
                      ].join(" ")}
                    >
                      {cat}
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="md:hidden mb-4">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {categories.map((cat) => {
                  const active = cat === activeCategory;
                  return (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={[
                        "shrink-0 rounded-full border px-4 py-2 text-sm transition",
                        active
                          ? "border-brand-500 bg-brand-500 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                      ].join(" ")}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="animate-pulse rounded-2xl border border-slate-200 bg-white h-[250px]"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
                {error}
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
                No recipes match your search.
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

