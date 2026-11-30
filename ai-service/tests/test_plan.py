from app.graph.workflow import plan_itinerary
from app.schemas.itinerary import ItineraryPlanRequest


def test_plan_returns_structured_days():
    req = ItineraryPlanRequest(
        userMessage="Seven days in the hill country",
        budgetAmount=250000,
        currencyCode="LKR",
        durationDays=3,
        preferredDestinations=["Ella", "Kandy", "Sigiriya"],
        interests=["nature", "culture"],
        groupSize=2,
    )
    result = plan_itinerary(req)
    assert len(result.days) == 3
    assert result.currency_code == "LKR"
    assert any("confirm prices" in w.lower() for w in result.warnings)
