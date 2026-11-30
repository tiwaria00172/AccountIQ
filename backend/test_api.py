import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_endpoints():
    print("Testing AccountIQ FastAPI Endpoints...")
    
    # 1. Health
    r = client.get("/api/health")
    assert r.status_code == 200, f"Health failed: {r.status_code}"
    print("✓ Health Check:", r.json()["platform"])

    # 2. Demo Roles
    r = client.get("/api/demo/roles")
    assert r.status_code == 200
    print(f"✓ Demo Roles ({len(r.json()['roles'])} roles loaded)")

    # 3. Dashboard Summary
    r = client.get("/api/dashboard/summary")
    assert r.status_code == 200
    data = r.json()
    print(f"✓ Dashboard Summary: {data['total_customers']} customers, {data['active_opportunities']} active opps, pipeline value: INR {data['potential_pipeline_value']:,.2f}")

    # 4. Customers List
    r = client.get("/api/customers?limit=5")
    assert r.status_code == 200
    custs = r.json()["customers"]
    print(f"✓ Customer List: {len(custs)} sample customers returned. Top: {custs[0]['company_name']}")

    # 5. Customer Detail
    cid = custs[0]["id"]
    r = client.get(f"/api/customers/{cid}")
    assert r.status_code == 200
    cdet = r.json()
    print(f"✓ Customer Detail for {cid}: {len(cdet['purchases'])} purchases, {len(cdet['signals'])} signals, {len(cdet['opportunities'])} opportunities")

    # 6. Opportunities List
    r = client.get("/api/opportunities?limit=5")
    assert r.status_code == 200
    opps = r.json()["opportunities"]
    print(f"✓ Opportunities List: {len(opps)} opportunities returned. Top confidence: {opps[0]['confidence_score']}% ({opps[0]['priority']})")

    # 7. Routing Team Workload
    r = client.get("/api/routing/team-workload")
    assert r.status_code == 200
    reps = r.json()
    print(f"✓ Sales Team Workload: {len(reps)} sales representatives tracked")

    # 8. Pilot Metrics
    r = client.get("/api/pilot/metrics")
    assert r.status_code == 200
    metrics = r.json()
    print(f"✓ Pilot Performance Metrics: {len(metrics)} KPIs tracked")

    # 9. Pilot Timeline & Decision Framework
    r = client.get("/api/pilot/timeline")
    assert r.status_code == 200
    timeline = r.json()
    print(f"✓ Pilot Timeline: {len(timeline['phases'])} phases, Decision Framework: {timeline['decision_framework']['recommendation']}")

    print("\nALL BACKEND API TESTS PASSED SUCCESSFULLY! 🚀")

if __name__ == "__main__":
    test_endpoints()
