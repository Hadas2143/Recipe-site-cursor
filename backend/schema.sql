-- SQLite schema for recipes
-- Notes:
-- - We keep ingredients and steps as separate tables for easy rendering.
-- - Foreign keys use ON DELETE CASCADE so removing a recipe removes its children.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS recipes (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT NOT NULL,
  prep_minutes INTEGER NOT NULL,
  difficulty TEXT NOT NULL,
  portions INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS ingredients (
  id INTEGER PRIMARY KEY,
  recipe_id INTEGER NOT NULL,
  idx INTEGER NOT NULL,
  text TEXT NOT NULL,
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS steps (
  id INTEGER PRIMARY KEY,
  recipe_id INTEGER NOT NULL,
  idx INTEGER NOT NULL,
  instruction TEXT NOT NULL,
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ingredients_recipe_idx ON ingredients(recipe_id, idx);
CREATE INDEX IF NOT EXISTS idx_steps_recipe_idx ON steps(recipe_id, idx);
