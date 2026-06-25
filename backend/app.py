from fastapi import FastAPI
from pydantic import BaseModel
from agent_runner import run_agent
from fastapi.middleware.cors import CORSMiddleware
import os
from mcp_server import client
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class DashboardRequest(BaseModel):
    question: str

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/schema")
def get_db_schema():
    query = """
    SELECT
        table_name,
        column_name,
        data_type
    FROM
        `agentic_demo.INFORMATION_SCHEMA.COLUMNS`
    ORDER BY
        table_name, ordinal_position
    """
    try:
        rows = client.query(query).result()
        tables = {}
        for row in rows:
            if row.table_name not in tables:
                tables[row.table_name] = []
            tables[row.table_name].append({
                "name": row.column_name,
                "type": row.data_type
            })
        
        return [
            {"table_name": t_name, "columns": cols}
            for t_name, cols in tables.items()
        ]
    except Exception as e:
        return {"error": str(e)}

@app.post("/generate-dashboard")
async def generate_dashboard(
    request: DashboardRequest
):
    result = await run_agent(
        request.question
    )
    return result

# Serve Frontend static files if they exist
frontend_dist = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if not os.path.exists(frontend_dist):
    frontend_dist = os.path.join(os.path.dirname(__file__), "frontend", "dist")

if os.path.exists(frontend_dist):
    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")
    
    @app.get("/{catchall:path}")
    def serve_frontend(catchall: str):
        index_file = os.path.join(frontend_dist, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
        return {"error": "Vite index.html not found"}
else:
    @app.get("/")
    def index():
        return {"message": "FastAPI backend running. Build the frontend to serve the UI here."}