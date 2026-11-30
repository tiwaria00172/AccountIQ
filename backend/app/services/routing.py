import json
from typing import Optional, List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from backend.app.models.entities import (
    Opportunity, SalesRepresentative, Customer, Division, Product,
    OpportunityHistory, OpportunityNote
)

CITY_TO_REGION = {
    "Mumbai": "West",
    "Pune": "West",
    "Ahmedabad": "West",
    "Delhi NCR": "North",
    "Bengaluru": "South",
    "Chennai": "South",
    "Hyderabad": "South",
    "Kolkata": "East"
}

class RoutingEngine:
    def __init__(self, db: Session):
        self.db = db

    def route_opportunity(self, opportunity: Opportunity) -> Dict[str, Any]:
        """
        Calculates optimal sales rep for an opportunity using deterministic multi-factor routing:
        1. Division alignment (Mandatory)
        2. Availability status (Must not be 'On Leave')
        3. Regional alignment (City to Region map)
        4. Expertise matching (Domain keywords)
        5. Workload balancing (Active opportunity load penalty)
        """
        cust = opportunity.customer
        div_id = opportunity.assigned_division_id

        # 1. Eligible reps in division
        eligible_reps = self.db.query(SalesRepresentative).filter(
            SalesRepresentative.division_id == div_id,
            SalesRepresentative.availability_status != "On Leave"
        ).all()

        if not eligible_reps:
            # Fallback to any rep in division
            eligible_reps = self.db.query(SalesRepresentative).filter(
                SalesRepresentative.division_id == div_id
            ).all()

        if not eligible_reps:
            return {
                "success": False,
                "error": f"No sales representatives found for division {div_id}",
                "rep_id": None
            }

        cust_region = CITY_TO_REGION.get(cust.location, "West") if cust else "West"

        best_rep = None
        best_score = -9999.0
        reasons = []

        ranked_reps = []

        for rep in eligible_reps:
            score = 100.0
            factor_notes = []

            # Availability penalty
            if rep.availability_status == "Busy":
                score -= 15.0
                factor_notes.append("High current utilization (-15)")
            else:
                score += 10.0
                factor_notes.append("Status: Available (+10)")

            # Region affinity
            if rep.region == cust_region:
                score += 35.0
                factor_notes.append(f"Regional proximity match: {rep.region} (+35)")
            else:
                factor_notes.append(f"Cross-region: {rep.region} vs {cust_region} (0)")

            # Expertise affinity
            target_keywords = []
            if opportunity.product:
                target_keywords = [opportunity.product.name.lower(), opportunity.product.category.lower()]
            elif opportunity.solution_name:
                target_keywords = [opportunity.solution_name.lower()]

            exp_lower = rep.expertise.lower()
            exp_match = any(k in exp_lower for kw in target_keywords for k in kw.split())
            if exp_match:
                score += 25.0
                factor_notes.append("Specialized domain expertise (+25)")

            # Workload penalty: 4 points per active opportunity
            workload_penalty = rep.active_opportunity_count * 4.0
            score -= workload_penalty
            factor_notes.append(f"Workload: {rep.active_opportunity_count} active opps (-{workload_penalty:.0f})")

            ranked_reps.append({
                "rep": rep,
                "score": score,
                "notes": factor_notes
            })

        ranked_reps.sort(key=lambda x: x["score"], reverse=True)
        winner = ranked_reps[0]

        reason_str = (
            f"Assigned to {winner['rep'].name} ({winner['rep'].region} Region). "
            f"Routing score: {winner['score']:.1f}. Factors: " + "; ".join(winner['notes'])
        )

        return {
            "success": True,
            "rep_id": winner["rep"].id,
            "rep_name": winner["rep"].name,
            "score": winner["score"],
            "reason": reason_str,
            "division_id": div_id,
            "ranked_candidates": [
                {
                    "rep_id": r["rep"].id,
                    "rep_name": r["rep"].name,
                    "score": round(r["score"], 1),
                    "active_opps": r["rep"].active_opportunity_count,
                    "region": r["rep"].region,
                    "status": r["rep"].availability_status
                }
                for r in ranked_reps
            ]
        }

    def assign_opportunity(
        self,
        opportunity_id: str,
        rep_id: str,
        assigned_by: str = "Sales Routing Engine",
        reason: Optional[str] = None
    ) -> Opportunity:
        """Assigns or reassigns an opportunity and updates rep counts & audit trail."""
        opp = self.db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
        if not opp:
            raise ValueError(f"Opportunity {opportunity_id} not found")

        old_rep_id = opp.assigned_rep_id
        old_rep = self.db.query(SalesRepresentative).filter(SalesRepresentative.id == old_rep_id).first() if old_rep_id else None
        new_rep = self.db.query(SalesRepresentative).filter(SalesRepresentative.id == rep_id).first()
        if not new_rep:
            raise ValueError(f"Sales representative {rep_id} not found")

        opp.assigned_rep_id = new_rep.id
        if opp.status == "Detected":
            opp.status = "Assigned"

        # Update rep opportunity counts
        if old_rep and old_rep.id != new_rep.id:
            old_rep.active_opportunity_count = max(0, old_rep.active_opportunity_count - 1)
        new_rep.active_opportunity_count += 1

        # Audit History
        hist = OpportunityHistory(
            opportunity_id=opp.id,
            from_status=opp.status,
            to_status="Assigned",
            changed_by=assigned_by,
            change_reason=reason or f"Opportunity routed to {new_rep.name} based on workload and expertise match.",
            timestamp=datetime.utcnow()
        )
        self.db.add(hist)

        # Note
        note = OpportunityNote(
            opportunity_id=opp.id,
            author_name=assigned_by,
            author_role="Routing Service",
            note=f"Assigned owner: {new_rep.name} ({new_rep.division.name if new_rep.division else new_rep.division_id}). Reason: {reason or 'Automated smart dispatch.'}",
            created_at=datetime.utcnow()
        )
        self.db.add(note)

        self.db.commit()
        self.db.refresh(opp)
        return opp

    def get_unassigned_and_overdue(self) -> Dict[str, Any]:
        """Manager view for unassigned opportunities and opportunities overdue for follow-up."""
        now = datetime.utcnow()
        fourteen_days_ago = now - timedelta(days=14)

        unassigned = self.db.query(Opportunity).filter(
            Opportunity.assigned_rep_id.is_(None),
            Opportunity.status.notin_(["Won", "Lost"])
        ).all()

        overdue = self.db.query(Opportunity).filter(
            Opportunity.status.in_(["Detected", "Assigned"]),
            Opportunity.created_at <= fourteen_days_ago
        ).all()

        return {
            "unassigned_count": len(unassigned),
            "overdue_count": len(overdue),
            "unassigned_opportunities": unassigned,
            "overdue_opportunities": overdue
        }
