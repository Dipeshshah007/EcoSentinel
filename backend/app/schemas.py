import datetime as dt
from typing import Optional, List
from pydantic import BaseModel, Field


class LocationCreate(BaseModel):
    name: str
    country: Optional[str] = ""
    latitude: float
    longitude: float


class LocationOut(BaseModel):
    id: int
    name: str
    country: str
    latitude: float
    longitude: float
    is_watched: bool
    created_at: dt.datetime

    class Config:
        from_attributes = True


class RiskAssessmentOut(BaseModel):
    id: int
    location_id: int
    created_at: dt.datetime
    temperature_c: Optional[float]
    humidity_pct: Optional[float]
    wind_speed_ms: Optional[float]
    weather_condition: Optional[str]
    aqi: Optional[int]
    pm25: Optional[float]
    nearby_events: Optional[str]
    seismic_magnitude: Optional[float]
    overall_risk_score: float
    risk_level: str
    category_scores: Optional[str]
    reasoning: Optional[str]
    recommended_actions: Optional[str]

    class Config:
        from_attributes = True


class AlertOut(BaseModel):
    id: int
    location_id: int
    created_at: dt.datetime
    severity: str
    title: str
    message: str
    acknowledged: bool

    class Config:
        from_attributes = True


class AnalyzeRequest(BaseModel):
    location_id: int


class DashboardSummary(BaseModel):
    total_locations: int
    active_alerts: int
    high_risk_locations: int
    average_risk_score: float
    last_updated: Optional[dt.datetime] = None
