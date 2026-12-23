import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from .routers import auth, transactions, goals, dashboard, budgets

load_dotenv()
Base.metadata.create_all(bind=engine)

app = FastAPI(title="NUVIA API", version="0.1.0",
              description="Personal finance navigator API")
origins = [x.strip() for x in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if x.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])

@app.get("/")
def root():
    return {"name": "NUVIA API", "status": "ok", "docs": "/docs"}

app.include_router(auth.router, prefix="/api")
app.include_router(transactions.router, prefix="/api")
app.include_router(goals.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(budgets.router, prefix="/api")