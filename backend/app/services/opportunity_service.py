from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from datetime import datetime, date

from backend.app.models.entities import (
    Opportunity, OpportunityNote, OpportunityHistory, SalesRepresentative, Customer
)
from backend.app.schemas.schemas import OpportunityUpdate, OpportunityNoteCreate

VALID_TRANSITIONS = {
    "Detected": ["Assigned", "Accepted", "Lost"],
    "Assigned": ["Accepted", "Lost", "Assigned"],
    "Accepted": ["Contacted", "Lost", "Assigned"],
    "Contacted": ["Proposal Sent", "Negotiation", "Lost"],
    "Proposal Sent": ["Negotiation", "Won", "Lost"],
    "Negotiation": ["Won", "Lost", "Proposal Sent"],
    "Won": [],
    "Lost": ["Detected"]  # Can revive
}

class OpportunityLifecycleService:
    def __init__(self, db: Session):
        self.db = db

    def update_opportunity_status(
        self,
        opportunity_id: str,
        update_data: OpportunityUpdate
    ) -> Opportunity:
        opp = self.db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
        if not opp:
            raise ValueError(f"Opportunity {opportunity_id} not found")

        old_status = opp.status
        new_status = update_data.status or old_status

        # If status changed, record history
        if new_status != old_status:
            opp.status = new_status
            opp.last_updated_at = datetime.utcnow()

            hist = OpportunityHistory(
                opportunity_id=opp.id,
                from_status=old_status,
                to_status=new_status,
                changed_by=update_data.changed_by or "Sales Representative",
                change_reason=update_data.notes or f"Status transitioned from {old_status} to {new_status}",
                timestamp=datetime.utcnow()
            )
            self.db.add(hist)

            # If marked Won, update rep's won_revenue and decrement active count
            if new_status == "Won":
                if opp.assigned_rep:
                    opp.assigned_rep.won_revenue += opp.estimated_value
                    opp.assigned_rep.active_opportunity_count = max(0, opp.assigned_rep.active_opportunity_count - 1)
            elif old_status == "Won" and new_status != "Won":
                if opp.assigned_rep:
                    opp.assigned_rep.won_revenue = max(0.0, opp.assigned_rep.won_revenue - opp.estimated_value)

            if new_status == "Lost" and old_status != "Lost":
                if opp.assigned_rep:
                    opp.assigned_rep.active_opportunity_count = max(0, opp.assigned_rep.active_opportunity_count - 1)
                if update_data.loss_reason:
                    opp.loss_reason = update_data.loss_reason

        # Update other fields if provided
        if update_data.estimated_value is not None:
            opp.estimated_value = update_data.estimated_value
        if update_data.next_follow_up_date is not None:
            opp.next_follow_up_date = update_data.next_follow_up_date
        if update_data.expected_closing_date is not None:
            opp.expected_closing_date = update_data.expected_closing_date
        if update_data.assigned_rep_id is not None and update_data.assigned_rep_id != opp.assigned_rep_id:
            opp.assigned_rep_id = update_data.assigned_rep_id
        if update_data.notes:
            note = OpportunityNote(
                opportunity_id=opp.id,
                author_name=update_data.changed_by or "Sales Representative",
                author_role="User",
                note=update_data.notes,
                created_at=datetime.utcnow()
            )
            self.db.add(note)

        self.db.commit()
        self.db.refresh(opp)
        return opp

    def add_note(self, opportunity_id: str, note_data: OpportunityNoteCreate) -> OpportunityNote:
        opp = self.db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
        if not opp:
            raise ValueError(f"Opportunity {opportunity_id} not found")

        note = OpportunityNote(
            opportunity_id=opportunity_id,
            author_name=note_data.author_name,
            author_role=note_data.author_role,
            note=note_data.note,
            created_at=datetime.utcnow()
        )
        self.db.add(note)
        self.db.commit()
        self.db.refresh(note)
        return note
