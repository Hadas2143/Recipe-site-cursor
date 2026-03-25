# Backend (FastAPI + SQLite)

## Run locally

1. Create and activate a virtual environment (recommended).
2. Install dependencies:

   `pip install -r requirements.txt`

3. Start the server:

   `uvicorn app:app --reload --port 8000`

The API will automatically create the SQLite database and seed it from `data/mock_recipes.json` on first run.

## API

- `GET /api/recipes`
- `GET /api/recipes?category=Breakfast`
- `GET /api/recipes/{recipe_id}`
- `GET /api/categories`
