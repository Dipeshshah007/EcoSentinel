import datetime as dt
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship

from app.database import Base


class Location(Base):
    __tablename__ = "locations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    country = Column(String(80), default="")
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    created_at = Column(DateTime, default=dt.datetime.utcnow)
    is_watched = Column(Boolean, default=True)

    risk_assessments = relationship("RiskAssessment", back_populates="location", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="location", cascade="all, delete-orphan")


class RiskAssessment(Base):
    """One snapshot produced by the agent pipeline for a location."""
    __tablename__ = "risk_assessments"

    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"))
    created_at = Column(DateTime, default=dt.datetime.utcnow, index=True)

    # Raw signals collected by the DataCollectorAgent
    temperature_c = Column(Float, nullable=True)
    humidity_pct = Column(Float, nullable=True)
    wind_speed_ms = Column(Float, nullable=True)
    weather_condition = Column(String(120), nullable=True)
    aqi = Column(Integer, nullable=True)
    pm25 = Column(Float, nullable=True)
    nearby_events = Column(Text, nullable=True)   # JSON string: wildfires/storms/quakes
    seismic_magnitude = Column(Float, nullable=True)

    # Output of the RiskAnalyzerAgent
    overall_risk_score = Column(Float, nullable=False)     # 0-100
    risk_level = Column(String(20), nullable=False)        # LOW/MODERATE/HIGH/CRITICAL
    category_scores = Column(Text, nullable=True)          # JSON: {air, weather, disaster, seismic}
    reasoning = Column(Text, nullable=True)                # LLM / rule-based explanation
    recommended_actions = Column(Text, nullable=True)      # JSON list of strings

    location = relationship("Location", back_populates="risk_assessments")


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"))
    created_at = Column(DateTime, default=dt.datetime.utcnow, index=True)
    severity = Column(String(20), nullable=False)   # INFO/WARNING/CRITICAL
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    acknowledged = Column(Boolean, default=False)

    location = relationship("Location", back_populates="alerts")
