from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.graph.workflow import plan_itinerary
from app.schemas.itinerary import ItineraryPlanRequest, ItineraryPlanResponse

app = FastAPI(
    title="SerendibLuxe AI Service",
    description="Multi-agent itinerary planning for SerendibLuxe (LangGraph workflow).",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:8080"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy", "service": "serendibluxe-ai"}


@app.post("/v1/itinerary/plan", response_model=ItineraryPlanResponse)
def create_plan(request: ItineraryPlanRequest) -> ItineraryPlanResponse:
    return plan_itinerary(request)
