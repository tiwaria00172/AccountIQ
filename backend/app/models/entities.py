from datetime import datetime, date
from typing import Optional, List
from sqlalchemy import (
    Column, String, Integer, Float, DateTime, Date, Boolean,
    ForeignKey, Text
)
from sqlalchemy.orm import relationship
from backend.app.database.session import Base

class Division(Base):
    __tablename__ = "divisions"

    id = Column(String(50), primary_key=True)
    name = Column(String(100), nullable=False)
    code = Column(String(20), nullable=False, unique=True)
    description = Column(Text, nullable=True)
    target_quarterly_revenue = Column(Float, default=10000000.0)

    # Relationships
    sales_reps = relationship("SalesRepresentative", back_populates="division")
    products = relationship("Product", back_populates="division")
    opportunities = relationship("Opportunity", back_populates="assigned_division")


class SalesRepresentative(Base):
    __tablename__ = "sales_representatives"

    id = Column(String(50), primary_key=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), nullable=False, unique=True)
    division_id = Column(String(50), ForeignKey("divisions.id"), nullable=False)
    expertise = Column(String(200), nullable=False)
    region = Column(String(50), nullable=False)  # North, West, South, East
    active_opportunity_count = Column(Integer, default=0)
    quota_target = Column(Float, default=5000000.0)
    won_revenue = Column(Float, default=0.0)
    availability_status = Column(String(30), default="Available")  # Available, Busy, On Leave

    # Relationships
    division = relationship("Division", back_populates="sales_reps")
    customers = relationship("Customer", back_populates="assigned_rep")
    opportunities = relationship("Opportunity", back_populates="assigned_rep")


class Customer(Base):
    __tablename__ = "customers"

    id = Column(String(50), primary_key=True)
    company_name = Column(String(150), nullable=False)
    industry = Column(String(100), nullable=False)
    location = Column(String(100), nullable=False)
    company_size = Column(String(50), nullable=False)  # SMB, Mid-Market, Enterprise, Large Enterprise
    employee_count = Column(Integer, default=100)
    annual_it_budget = Column(Float, default=5000000.0)
    customer_segment = Column(String(50), default="Growth Tier 2")  # Strategic Tier 1, Growth Tier 2, Standard Tier 3
    assigned_rep_id = Column(String(50), ForeignKey("sales_representatives.id"), nullable=True)
    assigned_division_id = Column(String(50), ForeignKey("divisions.id"), nullable=True)
    total_historical_spend = Column(Float, default=0.0)
    last_purchase_date = Column(Date, nullable=True)
    purchase_count = Column(Integer, default=0)
    relationship_status = Column(String(50), default="Active")  # Active, At Risk, Dormant, Expanding
    credit_rating = Column(String(20), default="A")
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    assigned_rep = relationship("SalesRepresentative", back_populates="customers")
    purchases = relationship("Purchase", back_populates="customer", cascade="all, delete-orphan")
    interactions = relationship("CustomerInteraction", back_populates="customer", cascade="all, delete-orphan")
    signals = relationship("BusinessSignal", back_populates="customer", cascade="all, delete-orphan")
    opportunities = relationship("Opportunity", back_populates="customer", cascade="all, delete-orphan")


class Product(Base):
    __tablename__ = "products"

    id = Column(String(50), primary_key=True)
    name = Column(String(150), nullable=False)
    category = Column(String(100), nullable=False)
    division_id = Column(String(50), ForeignKey("divisions.id"), nullable=False)
    unit_price = Column(Float, nullable=False)
    description = Column(Text, nullable=True)
    compatible_products = Column(Text, default="[]")  # JSON string array of Product IDs
    revenue_type = Column(String(50), default="One-time")  # One-time, Recurring, Subscription
    recurring_annual_value = Column(Float, default=0.0)
    target_industries = Column(Text, default="[]")  # JSON string array of Industries
    margin_pct = Column(Float, default=18.5)

    # Relationships
    division = relationship("Division", back_populates="products")
    purchases = relationship("Purchase", back_populates="product")
    opportunities = relationship("Opportunity", back_populates="product")


class Purchase(Base):
    __tablename__ = "purchases"

    id = Column(String(50), primary_key=True)
    customer_id = Column(String(50), ForeignKey("customers.id"), nullable=False)
    product_id = Column(String(50), ForeignKey("products.id"), nullable=False)
    purchase_date = Column(Date, nullable=False)
    quantity = Column(Integer, default=1)
    unit_price = Column(Float, nullable=False)
    total_value = Column(Float, nullable=False)
    invoice_number = Column(String(50), nullable=True)
    status = Column(String(30), default="Completed")

    # Relationships
    customer = relationship("Customer", back_populates="purchases")
    product = relationship("Product", back_populates="purchases")


class CustomerInteraction(Base):
    __tablename__ = "customer_interactions"

    id = Column(String(50), primary_key=True)
    customer_id = Column(String(50), ForeignKey("customers.id"), nullable=False)
    interaction_type = Column(String(100), nullable=False)  # Sales Meeting, Support Ticket, Review, Email, Product Demo
    date = Column(Date, nullable=False)
    description = Column(Text, nullable=False)
    detected_intent = Column(String(150), nullable=True)  # e.g., Cloud Migration, Security Audit, Expansion
    sentiment = Column(String(30), default="Neutral")  # Positive, Neutral, Urgent

    # Relationships
    customer = relationship("Customer", back_populates="interactions")


class BusinessSignal(Base):
    __tablename__ = "business_signals"

    id = Column(String(50), primary_key=True)
    customer_id = Column(String(50), ForeignKey("customers.id"), nullable=False)
    signal_type = Column(String(100), nullable=False)  # Branch Expansion, Headcount Growth, Security Mandate, Cloud Strategy
    description = Column(Text, nullable=False)
    date_detected = Column(Date, nullable=False)
    confidence = Column(Float, default=0.85)
    status = Column(String(30), default="Active")  # Active, Addressed, Expired

    # Relationships
    customer = relationship("Customer", back_populates="signals")


class Opportunity(Base):
    __tablename__ = "opportunities"

    id = Column(String(50), primary_key=True)
    customer_id = Column(String(50), ForeignKey("customers.id"), nullable=False)
    recommendation_type = Column(String(50), nullable=False)  # Cross-sell, Upsell, Integrated Solution
    product_id = Column(String(50), ForeignKey("products.id"), nullable=True)
    solution_name = Column(String(150), nullable=True)
    solution_components = Column(Text, default="[]")  # JSON string array
    estimated_value = Column(Float, nullable=False)
    confidence_score = Column(Float, nullable=False)  # 0 to 100
    conversion_probability = Column(Float, default=0.5)  # 0.0 to 1.0
    priority = Column(String(20), default="Medium")  # High, Medium, Low
    assigned_division_id = Column(String(50), ForeignKey("divisions.id"), nullable=False)
    assigned_rep_id = Column(String(50), ForeignKey("sales_representatives.id"), nullable=True)
    supporting_division_ids = Column(Text, default="[]")  # JSON string array
    status = Column(String(50), default="Detected")  # Detected, Assigned, Accepted, Contacted, Proposal Sent, Negotiation, Won, Lost
    score_breakdown = Column(Text, default="{}")  # JSON object with 6 factor scores
    explanation = Column(Text, nullable=False)
    supporting_signals = Column(Text, default="[]")  # JSON string array
    created_at = Column(DateTime, default=datetime.utcnow)
    last_updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    expected_closing_date = Column(Date, nullable=True)
    next_follow_up_date = Column(Date, nullable=True)
    loss_reason = Column(String(200), nullable=True)

    # Relationships
    customer = relationship("Customer", back_populates="opportunities")
    product = relationship("Product", back_populates="opportunities")
    assigned_division = relationship("Division", back_populates="opportunities")
    assigned_rep = relationship("SalesRepresentative", back_populates="opportunities")
    notes = relationship("OpportunityNote", back_populates="opportunity", cascade="all, delete-orphan")
    history = relationship("OpportunityHistory", back_populates="opportunity", cascade="all, delete-orphan")


class OpportunityNote(Base):
    __tablename__ = "opportunity_notes"

    id = Column(Integer, primary_key=True, autoincrement=True)
    opportunity_id = Column(String(50), ForeignKey("opportunities.id"), nullable=False)
    author_name = Column(String(100), nullable=False)
    author_role = Column(String(50), nullable=False)
    note = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    opportunity = relationship("Opportunity", back_populates="notes")


class OpportunityHistory(Base):
    __tablename__ = "opportunity_history"

    id = Column(Integer, primary_key=True, autoincrement=True)
    opportunity_id = Column(String(50), ForeignKey("opportunities.id"), nullable=False)
    from_status = Column(String(50), nullable=False)
    to_status = Column(String(50), nullable=False)
    changed_by = Column(String(100), nullable=False)
    change_reason = Column(String(250), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    # Relationships
    opportunity = relationship("Opportunity", back_populates="history")


class PilotMetric(Base):
    __tablename__ = "pilot_metrics"

    id = Column(String(50), primary_key=True)
    metric_name = Column(String(100), nullable=False)
    category = Column(String(50), nullable=False)  # Revenue, Adoption, Operational, Efficiency
    baseline_value = Column(Float, nullable=False)
    target_value = Column(Float, nullable=False)
    current_value = Column(Float, nullable=False)
    unit = Column(String(30), nullable=False)  # Lakhs INR, %, Days, Hours
    month_trends = Column(Text, default="[]")  # JSON string array of 6 monthly floats
    status = Column(String(30), default="On Track")  # Exceeding, On Track, Needs Attention
    description = Column(Text, nullable=True)


class DataQualityIssue(Base):
    __tablename__ = "data_quality_issues"

    id = Column(Integer, primary_key=True, autoincrement=True)
    issue_type = Column(String(50), nullable=False)  # Duplicate Customer, Missing Field, Inconsistent Naming, Uncategorized Product
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    original_value = Column(Text, nullable=True)
    cleaned_value = Column(Text, nullable=True)
    is_resolved = Column(Boolean, default=False)
    detected_at = Column(DateTime, default=datetime.utcnow)
