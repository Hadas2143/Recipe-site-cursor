const API_BASE = ""; // Vite dev server proxies /api to backend.

async function requestJson(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Request failed (${res.status}): ${text || res.statusText}`);
  }
  return res.json();
}

export function fetchCategories() {
  return requestJson("/api/categories");
}

export function fetchRecipes(category) {
  const url = category ? `/api/recipes?category=${encodeURIComponent(category)}` : `/api/recipes`;
  return requestJson(url);
}

export function fetchRecipeDetail(id) {
  return requestJson(`/api/recipes/${encodeURIComponent(id)}`);
}

