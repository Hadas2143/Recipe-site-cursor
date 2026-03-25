import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchRecipeDetail } from "../api.js";

function DifficultyPill({ difficulty }) {
  const normalized = (difficulty || "").toLowerCase();
  let style =
    "bg-slate-100 text-slate-700 border-slate-200";
  if (normalized === "easy") style = "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (normalized === "medium") style = "bg-amber-50 text-amber-700 border-amber-200";
  if (normalized === "hard") style = "bg-rose-50 text-rose-700 border-rose-200";

  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${style}`}>
      {difficulty}
    </span>
  );
}

export default function RecipeDetailPage() {
  const { id } = useParams();
  const recipeId = Number(id);

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [checked, setChecked] = useState({});

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchRecipeDetail(recipeId);
        if (!mounted) return;
        setRecipe(data);
        // Reset checkboxes for each recipe load.
        const initial = {};
        (data.ingredients || []).forEach((ing) => {
          initial[ing.id] = false;
        });
        setChecked(initial);
      } catch (e) {
        if (!mounted) return;
        setError(e?.message || "Failed to load recipe.");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [recipeId]);

  const checkedCount = useMemo(() => {
    return Object.values(checked).filter(Boolean).length;
  }, [checked]);

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-4 pb-14 pt-8">
        <div className="rounded-2xl border border-slate-200 bg-white animate-pulse h-[420px]" />
      </section>
    );
  }

  if (error || !recipe) {
    return (
      <section className="mx-auto max-w-6xl px-4 pb-14 pt-8">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
          {error || "Recipe not found."}
        </div>
        <div className="mt-4">
          <Link to="/" className="text-brand-700 underline">
            Back to recipes
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 pb-14 pt-8">
      <div className="mb-4">
        <Link to="/" className="text-sm text-slate-600 hover:text-slate-900 underline">
          Back to recipes
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="relative aspect-[16/9] bg-slate-100">
              <img
                src={recipe.image_url}
                alt={recipe.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold tracking-tight">{recipe.title}</h1>
                <DifficultyPill difficulty={recipe.difficulty} />
              </div>

              <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 border border-slate-200 px-3 py-1">
                  <span className="h-2 w-2 rounded-full bg-brand-500" />
                  {recipe.category}
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1">
                  Prep: {recipe.prep_minutes} min
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1">
                  Portions: {recipe.portions}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-slate-200 bg-white shadow-sm p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Step-by-step</h2>
            <ol className="mt-4 space-y-4">
              {(recipe.steps || []).map((step, idx) => (
                <li key={step.id} className="flex gap-3">
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white text-sm font-bold">
                    {idx + 1}
                  </div>
                  <div className="pt-1 text-slate-700 leading-relaxed">
                    {step.instruction}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="lg:col-span-2">
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Ingredients</h2>
              <div className="text-xs text-slate-500">
                {checkedCount} / {(recipe.ingredients || []).length} checked
              </div>
            </div>

            <div className="mt-3">
              <button
                className="w-full rounded-2xl bg-slate-900 text-white text-sm px-4 py-2 hover:bg-slate-800 transition"
                onClick={() => {
                  const next = { ...checked };
                  Object.keys(next).forEach((k) => {
                    next[k] = true;
                  });
                  setChecked(next);
                }}
              >
                Check all
              </button>
              <button
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white text-sm px-4 py-2 hover:bg-slate-50 transition"
                onClick={() => {
                  const next = { ...checked };
                  Object.keys(next).forEach((k) => {
                    next[k] = false;
                  });
                  setChecked(next);
                }}
              >
                Uncheck all
              </button>
            </div>

            <ul className="mt-4 space-y-2">
              {(recipe.ingredients || []).map((ing) => {
                const isChecked = Boolean(checked[ing.id]);
                return (
                  <li key={ing.id} className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-3 py-2">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => setChecked((prev) => ({ ...prev, [ing.id]: e.target.checked }))}
                      className="mt-1 h-4 w-4 accent-brand-500"
                    />
                    <span className={`${isChecked ? "line-through text-slate-400" : "text-slate-700"} text-sm leading-relaxed`}>
                      {ing.text}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 rounded-2xl bg-gradient-to-br from-brand-500/10 to-emerald-500/10 border border-brand-500/20 p-4">
              <div className="text-sm font-semibold text-slate-900">Portions</div>
              <div className="mt-1 text-slate-600 text-sm">{recipe.portions}</div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

