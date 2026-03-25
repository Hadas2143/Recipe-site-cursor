import json
import os
import sqlite3
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "recipes.db")
MOCK_JSON_PATH = os.path.join(BASE_DIR, "data", "mock_recipes.json")
SCHEMA_PATH = os.path.join(BASE_DIR, "schema.sql")


def _get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def _load_schema_if_needed() -> None:
    if not os.path.exists(SCHEMA_PATH):
        raise RuntimeError(f"Missing schema file: {SCHEMA_PATH}")

    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        schema_sql = f.read()

    conn = _get_connection()
    try:
        conn.executescript(schema_sql)
        conn.commit()
    finally:
        conn.close()


def _sync_db_from_mock_json() -> None:
    """
    Keep the SQLite DB in sync with `data/mock_recipes.json`.

    For this demo app, we want the UI to always match the mock JSON, even if `recipes.db`
    already exists from a previous run.
    """
    if not os.path.exists(MOCK_JSON_PATH):
        raise RuntimeError(f"Missing mock JSON file: {MOCK_JSON_PATH}")

    with open(MOCK_JSON_PATH, "r", encoding="utf-8") as f:
        recipes = json.load(f)

    conn = _get_connection()
    try:
        for recipe in recipes:
            conn.execute(
                """
                INSERT OR REPLACE INTO recipes (id, title, category, image_url, prep_minutes, difficulty, portions)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    recipe["id"],
                    recipe["title"],
                    recipe["category"],
                    recipe["image_url"],
                    recipe["prep_minutes"],
                    recipe["difficulty"],
                    recipe["portions"],
                ),
            )

            # Clear and reinsert children so indices stay correct.
            conn.execute("DELETE FROM ingredients WHERE recipe_id = ?;", (recipe["id"],))
            conn.execute("DELETE FROM steps WHERE recipe_id = ?;", (recipe["id"],))

            for idx, ing in enumerate(recipe.get("ingredients", [])):
                conn.execute(
                    """
                    INSERT INTO ingredients (recipe_id, idx, text)
                    VALUES (?, ?, ?)
                    """,
                    (recipe["id"], idx, ing["text"]),
                )

            for idx, instruction in enumerate(recipe.get("steps", [])):
                conn.execute(
                    """
                    INSERT INTO steps (recipe_id, idx, instruction)
                    VALUES (?, ?, ?)
                    """,
                    (recipe["id"], idx, instruction),
                )

        conn.commit()
    finally:
        conn.close()


def _fetch_recipes_summary(category: Optional[str] = None) -> List[Dict[str, Any]]:
    conn = _get_connection()
    try:
        if category and category.lower() != "all":
            rows = conn.execute(
                """
                SELECT id, title, category, image_url, prep_minutes, difficulty, portions
                FROM recipes
                WHERE category = ?
                ORDER BY prep_minutes ASC, id ASC
                """,
                (category,),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT id, title, category, image_url, prep_minutes, difficulty, portions
                FROM recipes
                ORDER BY prep_minutes ASC, id ASC
                """,
            ).fetchall()

        return [
            {
                "id": r["id"],
                "title": r["title"],
                "category": r["category"],
                "image_url": r["image_url"],
                "prep_minutes": r["prep_minutes"],
                "difficulty": r["difficulty"],
                "portions": r["portions"],
            }
            for r in rows
        ]
    finally:
        conn.close()


def _fetch_recipe_detail(recipe_id: int) -> Dict[str, Any]:
    conn = _get_connection()
    try:
        recipe_row = conn.execute(
            """
            SELECT id, title, category, image_url, prep_minutes, difficulty, portions
            FROM recipes
            WHERE id = ?
            """,
            (recipe_id,),
        ).fetchone()

        if not recipe_row:
            raise KeyError("not found")

        ingredients = conn.execute(
            """
            SELECT id, idx, text
            FROM ingredients
            WHERE recipe_id = ?
            ORDER BY idx ASC
            """,
            (recipe_id,),
        ).fetchall()

        steps = conn.execute(
            """
            SELECT id, idx, instruction
            FROM steps
            WHERE recipe_id = ?
            ORDER BY idx ASC
            """,
            (recipe_id,),
        ).fetchall()

        return {
            "id": recipe_row["id"],
            "title": recipe_row["title"],
            "category": recipe_row["category"],
            "image_url": recipe_row["image_url"],
            "prep_minutes": recipe_row["prep_minutes"],
            "difficulty": recipe_row["difficulty"],
            "portions": recipe_row["portions"],
            "ingredients": [
                {"id": ing["id"], "idx": ing["idx"], "text": ing["text"]} for ing in ingredients
            ],
            "steps": [
                {"id": st["id"], "idx": st["idx"], "instruction": st["instruction"]} for st in steps
            ],
        }
    finally:
        conn.close()


app = FastAPI(title="Recipe Website API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _startup() -> None:
    _load_schema_if_needed()
    _sync_db_from_mock_json()


@app.get("/api/recipes")
def get_recipes(category: Optional[str] = None) -> List[Dict[str, Any]]:
    return _fetch_recipes_summary(category=category)


@app.get("/api/categories")
def get_categories() -> List[str]:
    conn = _get_connection()
    try:
        rows = conn.execute(
            "SELECT DISTINCT category FROM recipes ORDER BY category ASC;"
        ).fetchall()
        return [r["category"] for r in rows]
    finally:
        conn.close()


@app.get("/api/recipes/{recipe_id}")
def get_recipe_detail(recipe_id: int) -> Dict[str, Any]:
    try:
        return _fetch_recipe_detail(recipe_id=recipe_id)
    except KeyError:
        raise HTTPException(status_code=404, detail="Recipe not found")


# Local dev sanity check:
#   uvicorn app:app --reload --port 8000
