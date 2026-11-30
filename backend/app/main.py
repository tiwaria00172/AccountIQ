import os
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

# Ensure backend is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from backend.app.database.session import engine, Base, SessionLocal
from backend.app.api.endpoints import router as api_router
from backend.app.models.entities import Customer, Opportunity
from backend.app.ai.recommender import RecommendationEngine

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: ensure tables exist
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    # If customers exist but opportunities are empty, run recommendation engine
    cust_count = db.query(Customer).count()
    opp_count = db.query(Opportunity).count()
    if cust_count > 0 and opp_count == 0:
        print("[Startup] Initializing recommendation engine...")
        eng = RecommendationEngine(db)
        eng.generate_all_recommendations()
        print("[Startup] Initial recommendations generated.")
    db.close()
    yield
    # Shutdown

app = FastAPI(
    title="AccountIQ API",
    description="AI-Powered B2B Cross-Sell & Solution Intelligence Platform for Creative Newtech Limited",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for frontend development and local servers
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")

# Serve built frontend static files if they exist (enables single-site all-in-one deployment)
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))
if os.path.exists(frontend_dist):
    from fastapi.staticfiles import StaticFiles
    from starlette.responses import FileResponse
    from fastapi import HTTPException

    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.api_route("/{full_path:path}", methods=["GET", "HEAD"])
    async def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API route not found")
        target_file = os.path.join(frontend_dist, full_path)
        if full_path and os.path.isfile(target_file):
            return FileResponse(target_file)
        return FileResponse(os.path.join(frontend_dist, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="127.0.0.1", port=8000, reload=True)
