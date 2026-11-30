# AI workflow design

## Agents (LangGraph nodes)

| Node | Responsibility |
| --- | --- |
| `preferences` | Parse duration, budget, interests, group size from the request |
| `destinations` | Select candidate stops from user preferences or a default Sri Lanka set |
| `route` | Order stops (cultural triangle → hill country heuristic) |
| `budget` | Flag budget/schedule issues; remind that prices are non-authoritative |
| `compose` | Emit structured `ItineraryPlanResponse` for the backend |

Current implementation: **deterministic stub** in `ai-service/app/graph/workflow.py`. LLM calls will replace heuristic text in a later phase while keeping the same graph shape.

## Contract

- `POST /v1/itinerary/plan` — mirrors backend `ItineraryPlanRequest` / `ItineraryPlanResponse`.
- Backend proxies via `AiItineraryPlanningService` and falls back to a safe draft if the service is down.

## Evaluation (planned)

- Relevance of destinations vs. user interests
- Completeness of day plans
- Budget warnings present when needed
- JSON schema validity
- Behavior on empty or contradictory input
