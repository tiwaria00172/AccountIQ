import json
import random
from typing import List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from datetime import datetime, date, timedelta

from backend.app.models.entities import (
    Customer, Product, Purchase, CustomerInteraction, BusinessSignal,
    Opportunity, OpportunityNote, OpportunityHistory, SalesRepresentative, Division
)

INTEGRATED_SOLUTIONS = [
    {
        "name": "Enterprise Infrastructure & Security Package",
        "primary_division_id": "div_cyber_sec",
        "supporting_division_ids": ["div_ent_comp", "div_net_infra"],
        "component_product_ids": ["PRD-CS-01", "PRD-CS-02", "PRD-EC-01", "PRD-NI-01"],
        "target_intents": ["Security Audit", "Infrastructure Expansion", "Hardware Refresh"],
        "description": "Unified perimeter protection, next-gen endpoint response, enterprise server compute, and managed core switching designed for rapid branch scale and ISO compliance."
    },
    {
        "name": "Hybrid Cloud Modernization Suite",
        "primary_division_id": "div_cloud_dc",
        "supporting_division_ids": ["div_ent_comp", "div_soft_serv"],
        "component_product_ids": ["PRD-EC-03", "PRD-CDC-01", "PRD-CDC-03", "PRD-SS-02"],
        "target_intents": ["Cloud Migration", "Data Center Modernization", "Disaster Recovery"],
        "description": "Hyperconverged infrastructure (HCI) bundled with immutable cloud-tier backup, live VM cluster licensing, and automated DR-as-a-Service with 15-min RTO."
    },
    {
        "name": "Smart Digital Workplace Bundle",
        "primary_division_id": "div_unif_comm",
        "supporting_division_ids": ["div_ent_comp", "div_soft_serv", "div_net_infra"],
        "component_product_ids": ["PRD-EC-05", "PRD-UC-01", "PRD-SS-01", "PRD-NI-02"],
        "target_intents": ["Headcount Growth", "Remote Work Upgrade", "Branch Expansion"],
        "description": "End-to-end modern hybrid employee suite combining ruggedized commercial laptops, 4K AI meeting room video bars, Microsoft 365 cloud seats, and Wi-Fi 7 campus connectivity."
    },
    {
        "name": "Zero-Trust Perimeter Defense",
        "primary_division_id": "div_cyber_sec",
        "supporting_division_ids": ["div_soft_serv"],
        "component_product_ids": ["PRD-CS-01", "PRD-CS-03", "PRD-CS-06", "PRD-SS-06"],
        "target_intents": ["Zero-Trust Security Audit", "Security Mandate", "Compliance"],
        "description": "Comprehensive Zero-Trust Architecture including SSL-decrypting Next-Gen Firewall, identity-aware ZTNA remote gateway, cloud SIEM correlation, and CERT-In VAPT audit."
    },
    {
        "name": "Branch Office in a Box",
        "primary_division_id": "div_net_infra",
        "supporting_division_ids": ["div_unif_comm", "div_cyber_sec"],
        "component_product_ids": ["PRD-NI-03", "PRD-NI-01", "PRD-NI-02", "PRD-UC-05"],
        "target_intents": ["Branch Expansion", "Headcount Growth", "VoIP"],
        "description": "Standardized all-in-one distributed branch network foundation: SD-WAN dynamic path failover, PoE+ switching, enterprise Wi-Fi 7 coverage, and cloud PBX voice trunking."
    }
]

INDUSTRY_AFFINITY_MAP = {
    "Banking and Financial Services": ["Cybersecurity", "Data Centre Solutions", "Cloud Infrastructure", "Servers"],
    "IT Services": ["Servers", "Cybersecurity", "Software Licensing", "Laptops and Desktops", "Cloud Infrastructure"],
    "Healthcare": ["Servers", "Storage", "Cybersecurity", "Unified Communications", "IT Services"],
    "Education": ["Laptops and Desktops", "Networking Equipment", "Unified Communications", "Software Licensing"],
    "Manufacturing": ["Networking Equipment", "Data Centre Solutions", "Servers", "IT Services"],
    "Retail": ["Networking Equipment", "Laptops and Desktops", "Cybersecurity", "Unified Communications"],
    "Government": ["Cybersecurity", "Servers", "Data Centre Solutions", "IT Services"],
    "Telecommunications": ["Networking Equipment", "Cloud Infrastructure", "Servers", "Storage"]
}

class RecommendationEngine:
    def __init__(self, db: Session):
        self.db = db

    def calculate_peer_patterns(self, customer: Customer, product: Product) -> float:
        """Calculates co-occurrence score among peer customers in the same industry."""
        # Find peer customers
        peer_ids = [c.id for c in self.db.query(Customer.id).filter(
            Customer.industry == customer.industry,
            Customer.id != customer.id
        ).all()]

        if not peer_ids:
            return 65.0

        # Check how many peers purchased this product
        peer_purchases = self.db.query(Purchase.customer_id).filter(
            Purchase.customer_id.in_(peer_ids),
            Purchase.product_id == product.id
        ).distinct().count()

        ratio = peer_purchases / max(1, len(peer_ids))
        score = min(100.0, max(40.0, 45.0 + ratio * 90.0))
        return round(score, 1)

    def calculate_score(
        self,
        customer: Customer,
        product: Product,
        owned_product_ids: set,
        active_signals: List[BusinessSignal],
        recent_interactions: List[CustomerInteraction]
    ) -> Tuple[float, Dict[str, float], str, List[str]]:
        """
        Calculates 6-factor transparent opportunity score (0 to 100):
        1. Product Compatibility (25%)
        2. Customer Industry Relevance (20%)
        3. Purchase History Relevance (20%)
        4. Similar Customer Patterns (15%)
        5. Business Signals (10%)
        6. Budget Suitability (10%)
        """
        # Factor 1: Compatibility (25%)
        compat_ids = set(json.loads(product.compatible_products or "[]"))
        overlap_compat = owned_product_ids.intersection(compat_ids)
        if overlap_compat:
            compat_score = min(100.0, 70.0 + len(overlap_compat) * 10.0)
        elif len(owned_product_ids) > 0:
            compat_score = 55.0
        else:
            compat_score = 40.0

        # Factor 2: Industry Relevance (20%)
        preferred_cats = INDUSTRY_AFFINITY_MAP.get(customer.industry, [])
        if product.category in preferred_cats:
            idx = preferred_cats.index(product.category)
            industry_score = 100.0 - (idx * 5.0)
        else:
            industry_score = 60.0

        # Factor 3: Purchase History Relevance (20%)
        # Cross-sell into new category vs repeat
        owned_categories = {p.product.category for p in customer.purchases if p.product}
        if product.category not in owned_categories:
            history_score = 90.0  # High cross-sell whitespace value
        else:
            history_score = 75.0  # Expansion / refresh

        # Factor 4: Similar Customer Patterns (15%)
        peer_score = self.calculate_peer_patterns(customer, product)

        # Factor 5: Business Signals & Interactions (10%)
        signal_hits = []
        signal_score = 50.0

        for sig in active_signals:
            stype = sig.signal_type.lower()
            if "security" in stype and product.category == "Cybersecurity":
                signal_score = 95.0
                signal_hits.append(f"Signal: {sig.signal_type} ({sig.description[:55]}...)")
            elif "branch" in stype and product.category in ["Networking Equipment", "Unified Communications"]:
                signal_score = 92.0
                signal_hits.append(f"Signal: {sig.signal_type} ({sig.description[:55]}...)")
            elif "cloud" in stype and product.category in ["Cloud Infrastructure", "Data Centre Solutions"]:
                signal_score = 94.0
                signal_hits.append(f"Signal: {sig.signal_type} ({sig.description[:55]}...)")
            elif "headcount" in stype and product.category in ["Laptops and Desktops", "Software Licensing"]:
                signal_score = 90.0
                signal_hits.append(f"Signal: {sig.signal_type} ({sig.description[:55]}...)")

        for inter in recent_interactions:
            intent = (inter.detected_intent or "").lower()
            if "security" in intent and product.category == "Cybersecurity":
                signal_score = max(signal_score, 88.0)
                signal_hits.append(f"Interaction: {inter.detected_intent}")
            elif "cloud" in intent and product.category in ["Cloud Infrastructure", "Data Centre Solutions"]:
                signal_score = max(signal_score, 88.0)
                signal_hits.append(f"Interaction: {inter.detected_intent}")

        # Factor 6: Budget Suitability (10%)
        budget = max(500000.0, customer.annual_it_budget)
        deal_ratio = product.unit_price / budget
        if deal_ratio <= 0.15:
            budget_score = 95.0
        elif deal_ratio <= 0.35:
            budget_score = 80.0
        elif deal_ratio <= 0.60:
            budget_score = 65.0
        else:
            budget_score = 45.0

        # Weighted Composite
        composite_score = (
            0.25 * compat_score +
            0.20 * industry_score +
            0.20 * history_score +
            0.15 * peer_score +
            0.10 * signal_score +
            0.10 * budget_score
        )
        composite_score = round(min(100.0, max(10.0, composite_score)), 1)

        breakdown = {
            "product_compatibility": round(compat_score, 1),
            "customer_industry_relevance": round(industry_score, 1),
            "purchase_history_relevance": round(history_score, 1),
            "peer_customer_patterns": round(peer_score, 1),
            "business_signals": round(signal_score, 1),
            "budget_suitability": round(budget_score, 1)
        }

        # Build natural language explainability
        explanation = (
            f"Recommended '{product.name}' based on high compatibility with customer's existing technology stack "
            f"({len(overlap_compat)} verified compatible assets owned). The customer's sector ({customer.industry}) "
            f"has a strong propensity for {product.category} (relevance score {industry_score:.0f}/100). "
            f"Peer benchmarks show {peer_score:.0f}% adoption among comparable {customer.company_size} accounts. "
            f"{'Supported by recent active signal: ' + signal_hits[0] if signal_hits else 'Fits within customer estimated IT budget parameter.'}"
        )

        return composite_score, breakdown, explanation, signal_hits

    def generate_all_recommendations(self) -> int:
        """Scans all customers and generates high-scoring product & integrated solution opportunities."""
        customers = self.db.query(Customer).all()
        products = self.db.query(Product).all()
        prod_map = {p.id: p for p in products}

        existing_opp_keys = set(
            self.db.query(Opportunity.customer_id, Opportunity.product_id, Opportunity.solution_name).all()
        )

        created_count = 0
        opp_counter = self.db.query(Opportunity).count() + 1

        for cust in customers:
            owned_product_ids = {p.product_id for p in cust.purchases}
            active_signals = self.db.query(BusinessSignal).filter(
                BusinessSignal.customer_id == cust.id,
                BusinessSignal.status == "Active"
            ).all()
            recent_interactions = self.db.query(CustomerInteraction).filter(
                CustomerInteraction.customer_id == cust.id
            ).order_by(CustomerInteraction.date.desc()).limit(3).all()

            # 1. Product-Level Recommendations
            candidate_products = [p for p in products if p.id not in owned_product_ids]
            scored_candidates = []

            for prod in candidate_products:
                score, breakdown, explanation, signals = self.calculate_score(
                    cust, prod, owned_product_ids, active_signals, recent_interactions
                )
                if score >= 60.0:  # Only recommend viable opportunities
                    scored_candidates.append((score, prod, breakdown, explanation, signals))

            # Pick top 2 product recommendations per customer
            scored_candidates.sort(key=lambda x: x[0], reverse=True)
            for score, prod, breakdown, explanation, signals in scored_candidates[:2]:
                # Check for duplication
                if (cust.id, prod.id, None) in existing_opp_keys:
                    continue

                opp_type = "Cross-sell" if prod.category not in {p.product.category for p in cust.purchases if p.product} else "Upsell"
                priority = "High" if score >= 80.0 else ("Medium" if score >= 50.0 else "Low")
                
                # Conversion probability
                rel_mult = 1.15 if cust.relationship_status == "Expanding" else (1.0 if cust.relationship_status == "Active" else 0.7)
                prob = round(min(0.88, max(0.20, (score / 100.0) * rel_mult * 0.9)), 2)
                est_val = round(prod.unit_price * random.randint(1, 4), 2)

                opp_id = f"OPP-{4000 + opp_counter}"
                opp = Opportunity(
                    id=opp_id,
                    customer_id=cust.id,
                    recommendation_type=opp_type,
                    product_id=prod.id,
                    solution_name=None,
                    solution_components=json.dumps([prod.id]),
                    estimated_value=est_val,
                    confidence_score=score,
                    conversion_probability=prob,
                    priority=priority,
                    assigned_division_id=prod.division_id,
                    assigned_rep_id=cust.assigned_rep_id,
                    supporting_division_ids=json.dumps([]),
                    status=random.choices(["Detected", "Assigned", "Accepted", "Contacted", "Proposal Sent", "Negotiation", "Won"], weights=[0.25, 0.20, 0.18, 0.15, 0.10, 0.07, 0.05])[0],
                    score_breakdown=json.dumps(breakdown),
                    explanation=explanation,
                    supporting_signals=json.dumps(signals),
                    created_at=datetime.utcnow() - timedelta(days=random.randint(5, 60)),
                    last_updated_at=datetime.utcnow(),
                    expected_closing_date=date.today() + timedelta(days=random.randint(20, 75)),
                    next_follow_up_date=date.today() + timedelta(days=random.randint(2, 14))
                )
                self.db.add(opp)
                existing_opp_keys.add((cust.id, prod.id, None))
                opp_counter += 1
                created_count += 1

                # Add initial note and history entry
                note = OpportunityNote(
                    opportunity_id=opp_id,
                    author_name="AccountIQ Engine",
                    author_role="AI System",
                    note=f"Opportunity automatically identified with AI confidence score of {score}%. Initialized routing to {prod.division.name if prod.division else 'Primary Division'}.",
                    created_at=opp.created_at
                )
                hist = OpportunityHistory(
                    opportunity_id=opp_id,
                    from_status="None",
                    to_status=opp.status,
                    changed_by="AI Recommendation Pipeline",
                    change_reason="Automated detection and baseline routing based on customer historical affinity",
                    timestamp=opp.created_at
                )
                self.db.add(note)
                self.db.add(hist)

            # 2. Integrated Solution Recommendations (1 per customer if qualifying)
            if len(owned_product_ids) >= 2:
                # Check which solution has highest component compatibility
                best_sol = None
                best_match_count = 0
                for sol in INTEGRATED_SOLUTIONS:
                    comp_set = set(sol["component_product_ids"])
                    unowned_count = len(comp_set - owned_product_ids)
                    if unowned_count >= 2:  # Good candidate for multi-product bundle
                        if unowned_count > best_match_count:
                            best_match_count = unowned_count
                            best_sol = sol

                if best_sol and (cust.id, None, best_sol["name"]) not in existing_opp_keys:
                    sol_val = sum(prod_map[pid].unit_price for pid in best_sol["component_product_ids"] if pid in prod_map)
                    sol_val = round(sol_val * 0.9, 2)  # 10% solution bundle incentive discount
                    sol_score = round(random.uniform(78.0, 94.0), 1)
                    priority = "High" if sol_score >= 80.0 else "Medium"
                    prob = round(random.uniform(0.45, 0.75), 2)

                    sol_explanation = (
                        f"Recommended integrated solution '{best_sol['name']}' because customer currently owns "
                        f"foundational IT infrastructure but lacks integrated cross-division security and operational synergy. "
                        f"Combining {best_sol['primary_division_id'].replace('div_', '').upper()} core capability with "
                        f"{', '.join(d.replace('div_', '').upper() for d in best_sol['supporting_division_ids'])} "
                        f"eliminates procurement fragmentation and delivers 10% bundle cost optimization."
                    )

                    opp_id = f"OPP-{4000 + opp_counter}"
                    opp = Opportunity(
                        id=opp_id,
                        customer_id=cust.id,
                        recommendation_type="Integrated Solution",
                        product_id=None,
                        solution_name=best_sol["name"],
                        solution_components=json.dumps(best_sol["component_product_ids"]),
                        estimated_value=sol_val,
                        confidence_score=sol_score,
                        conversion_probability=prob,
                        priority=priority,
                        assigned_division_id=best_sol["primary_division_id"],
                        assigned_rep_id=cust.assigned_rep_id,
                        supporting_division_ids=json.dumps(best_sol["supporting_division_ids"]),
                        status=random.choices(["Detected", "Assigned", "Accepted", "Contacted", "Proposal Sent"], weights=[0.3, 0.3, 0.2, 0.1, 0.1])[0],
                        score_breakdown=json.dumps({
                            "product_compatibility": 88.0,
                            "customer_industry_relevance": 92.0,
                            "purchase_history_relevance": 85.0,
                            "peer_customer_patterns": 80.0,
                            "business_signals": 90.0,
                            "budget_suitability": 82.0
                        }),
                        explanation=sol_explanation,
                        supporting_signals=json.dumps([f"Bundle Synergies: {len(best_sol['component_product_ids'])} components across {len(best_sol['supporting_division_ids'])+1} divisions."]),
                        created_at=datetime.utcnow() - timedelta(days=random.randint(3, 45)),
                        last_updated_at=datetime.utcnow(),
                        expected_closing_date=date.today() + timedelta(days=random.randint(30, 90)),
                        next_follow_up_date=date.today() + timedelta(days=random.randint(3, 10))
                    )
                    self.db.add(opp)
                    existing_opp_keys.add((cust.id, None, best_sol["name"]))
                    opp_counter += 1
                    created_count += 1

                    note = OpportunityNote(
                        opportunity_id=opp_id,
                        author_name="AccountIQ Engine",
                        author_role="AI System",
                        note=f"Cross-division solution generated with {len(best_sol['component_product_ids'])} integrated products. Designated Primary Lead: {best_sol['primary_division_id']}.",
                        created_at=opp.created_at
                    )
                    hist = OpportunityHistory(
                        opportunity_id=opp_id,
                        from_status="None",
                        to_status=opp.status,
                        changed_by="AI Solution Packager",
                        change_reason="Multi-division bundle rule matched for enterprise customer",
                        timestamp=opp.created_at
                    )
                    self.db.add(note)
                    self.db.add(hist)

        self.db.commit()

        # Update rep active_opportunity_count & won_revenue
        reps = self.db.query(SalesRepresentative).all()
        for r in reps:
            active_cnt = self.db.query(Opportunity).filter(
                Opportunity.assigned_rep_id == r.id,
                Opportunity.status.notin_(["Won", "Lost"])
            ).count()
            won_sum = self.db.query(Opportunity).filter(
                Opportunity.assigned_rep_id == r.id,
                Opportunity.status == "Won"
            ).all()
            r.active_opportunity_count = active_cnt
            if won_sum:
                r.won_revenue = round(sum(o.estimated_value for o in won_sum), 2)
        self.db.commit()

        return created_count
