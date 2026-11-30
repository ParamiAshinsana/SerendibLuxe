from pydantic import BaseModel, Field


class ItineraryPlanRequest(BaseModel):
    user_message: str = Field(alias="userMessage")
    budget_amount: float | None = Field(default=None, alias="budgetAmount")
    currency_code: str = Field(default="LKR", alias="currencyCode")
    duration_days: int | None = Field(default=None, alias="durationDays")
    start_date: str | None = Field(default=None, alias="startDate")
    preferred_destinations: list[str] = Field(default_factory=list, alias="preferredDestinations")
    interests: list[str] = Field(default_factory=list, alias="interests")
    group_size: int = Field(default=1, alias="groupSize")

    model_config = {"populate_by_name": True}


class ItineraryActivityPlan(BaseModel):
    title: str
    destination_slug: str | None = Field(default=None, alias="destinationSlug")
    notes: str | None = None
    estimated_cost: float | None = Field(default=None, alias="estimatedCost")
    currency_code: str | None = Field(default=None, alias="currencyCode")

    model_config = {"populate_by_name": True}


class ItineraryDayPlan(BaseModel):
    day_number: int = Field(alias="dayNumber")
    activities: list[ItineraryActivityPlan]

    model_config = {"populate_by_name": True}


class ItineraryPlanResponse(BaseModel):
    title: str
    days: list[ItineraryDayPlan]
    estimated_total: float | None = Field(default=None, alias="estimatedTotal")
    currency_code: str = Field(alias="currencyCode")
    warnings: list[str]
    source: str

    model_config = {"populate_by_name": True}
