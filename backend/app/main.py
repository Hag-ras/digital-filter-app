from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import filter_design

app = FastAPI(
    title="Digital Filter Design API",
    description="API for calculating filter frequency responses and generating C code from pole-zero placements.",
    version="1.0.0",
)

origins = [
    "http://localhost:5173",  
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Include the API endpoints defined in the router
app.include_router(filter_design.router)

@app.get("/", tags=["Root"])
async def read_root():
    """A simple endpoint to confirm the API is running."""
    return {"message": "Welcome to the Digital Filter Design API!"}
