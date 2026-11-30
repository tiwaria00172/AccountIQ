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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="127.0.0.1", port=8000, reload=True)
