import React from "react";
import { Link } from "react-router-dom";

function DifficultyBadge({ difficulty }) {
  const normalized = (difficulty || "").toLowerCase();
  let classes = "bg-slate-100 text-slate-700";
  if (normalized === "easy") classes = "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (normalized === "medium") classes = "bg-amber-50 text-amber-700 border-amber-200";
  if (normalized === "hard") classes = "bg-rose-50 text-rose-700 border-rose-200";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${classes}`}
    >
      {difficulty}
    </span>
  );
}

export default function RecipeCard({ recipe }) {
  return (
    <Link
      to={`/recipe/${recipe.id}`}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="relative aspect-[4/3] bg-slate-100">
        <img
          src={recipe.image_url}
          alt={recipe.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/40 to-transparent p-3">
          <div className="flex items-center justify-between gap-3">
            <DifficultyBadge difficulty={recipe.difficulty} />
            <span className="text-xs text-white/90">{recipe.category}</span>
          </div>
        </div>
      </div>

      <div className="p-4">
        <h3 className="text-base font-semibold leading-snug">{recipe.title}</h3>
        <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-brand-500" />
            {recipe.prep_minutes} min
          </span>
          <span className="text-slate-500">{recipe.portions} portions</span>
        </div>
      </div>
    </Link>
  );
}

