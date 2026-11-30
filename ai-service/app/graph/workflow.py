"""LangGraph-style multi-agent itinerary workflow (deterministic stub until LLM is wired)."""

from __future__ import annotations

from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from app.schemas.itinerary import (
    ItineraryActivityPlan,
    ItineraryDayPlan,
    ItineraryPlanRequest,
    ItineraryPlanResponse,
)


class PlannerState(TypedDict):
    request: ItineraryPlanRequest
    preferences: dict
    destinations: list[str]
    route: list[str]
    budget_notes: list[str]
    response: ItineraryPlanResponse | None


def _understand_preferences(state: PlannerState) -> PlannerState:
    req = state["request"]
    prefs = {
        "budget": req.budget_amount,
        "currency": req.currency_code,
        "days": req.duration_days or 3,
        "interests": req.interests or ["culture", "nature"],
        "group_size": req.group_size,
    }
    return {**state, "preferences": prefs}


def _evaluate_destinations(state: PlannerState) -> PlannerState:
    req = state["request"]
    catalog = req.preferred_destinations or [
        "Kandy",
        "Sigiriya",
        "Ella",
        "Nuwara Eliya",
        "Galle",
    ]
    days = state["preferences"]["days"]
    picked = catalog[: max(1, min(len(catalog), days))]
    return {**state, "destinations": picked}


def _plan_route(state: PlannerState) -> PlannerState:
    # Simple cultural triangle → hill country ordering when those names appear.
    order_key = ["Kandy", "Sigiriya", "Dambulla", "Nuwara Eliya", "Ella", "Galle", "Colombo"]
    dests = state["destinations"]

    def sort_key(name: str) -> tuple[int, str]:
        try:
            return (order_key.index(name), name)
        except ValueError:
            return (len(order_key), name)

    route = sorted(dests, key=sort_key)
    return {**state, "route": route}


def _review_budget(state: PlannerState) -> PlannerState:
    notes: list[str] = []
    budget = state["preferences"].get("budget")
    if budget is not None and budget <= 0:
        notes.append("Budget should be a positive amount.")
    if state["preferences"]["days"] > 14:
        notes.append("Trips longer than 14 days may need extra rest days.")
    notes.append(
        "Estimated costs are indicative only; confirm prices in SerendibLuxe before booking."
    )
    return {**state, "budget_notes": notes}


def _compose_response(state: PlannerState) -> PlannerState:
    req = state["request"]
    days = state["preferences"]["days"]
    route = state["route"] or state["destinations"]
    warnings = list(state.get("budget_notes", []))

    day_plans: list[ItineraryDayPlan] = []
    for day in range(1, days + 1):
        dest = route[(day - 1) % len(route)] if route else "Sri Lanka"
        day_plans.append(
            ItineraryDayPlan(
                dayNumber=day,
                activities=[
                    ItineraryActivityPlan(
                        title=f"Explore {dest}",
                        destinationSlug=dest.lower().replace(" ", "-"),
                        notes="Suggested pacing based on your preferences (verify opening hours locally).",
                        estimatedCost=None,
                        currencyCode=req.currency_code,
                    )
                ],
            )
        )

    title = req.user_message.strip()[:80] or "Your Sri Lanka journey"
    response = ItineraryPlanResponse(
        title=title if title else "Your Sri Lanka journey",
        days=day_plans,
        estimatedTotal=None,
        currencyCode=req.currency_code,
        warnings=warnings,
        source="langgraph-stub",
    )
    return {**state, "response": response}


def build_planner_graph():
    graph = StateGraph(PlannerState)
    graph.add_node("preferences", _understand_preferences)
    graph.add_node("destinations", _evaluate_destinations)
    graph.add_node("route", _plan_route)
    graph.add_node("budget", _review_budget)
    graph.add_node("compose", _compose_response)

    graph.add_edge(START, "preferences")
    graph.add_edge("preferences", "destinations")
    graph.add_edge("destinations", "route")
    graph.add_edge("route", "budget")
    graph.add_edge("budget", "compose")
    graph.add_edge("compose", END)

    return graph.compile()


_planner = build_planner_graph()


def plan_itinerary(request: ItineraryPlanRequest) -> ItineraryPlanResponse:
    result = _planner.invoke(
        {
            "request": request,
            "preferences": {},
            "destinations": [],
            "route": [],
            "budget_notes": [],
            "response": None,
        }
    )
    response = result.get("response")
    if response is None:
        raise RuntimeError("Planner did not produce a response")
    return response
