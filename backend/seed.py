import os
import sys
import json
import random
from datetime import datetime, date, timedelta
import pandas as pd

# Add parent directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.app.database.session import engine, SessionLocal, Base
from backend.app.models.entities import (
    Division, SalesRepresentative, Customer, Product, Purchase,
    CustomerInteraction, BusinessSignal, Opportunity, OpportunityNote,
    OpportunityHistory, PilotMetric, DataQualityIssue
)

random.seed(42)

DIVISIONS_DATA = [
    {
        "id": "div_ent_comp",
        "name": "Enterprise Computing",
        "code": "EC",
        "description": "High-performance servers, enterprise storage arrays, HCI, and compute infrastructure.",
        "target_quarterly_revenue": 15000000.0
    },
    {
        "id": "div_net_infra",
        "name": "Networking & Infrastructure",
        "code": "NI",
        "description": "Enterprise switches, routers, SD-WAN, wireless APs, and optical transport.",
        "target_quarterly_revenue": 12000000.0
    },
    {
        "id": "div_cyber_sec",
        "name": "Cybersecurity",
        "code": "CS",
        "description": "Next-gen firewalls, endpoint detection & response, zero-trust network access, and SIEM.",
        "target_quarterly_revenue": 14000000.0
    },
    {
        "id": "div_cloud_dc",
        "name": "Cloud & Data Centre",
        "code": "CDC",
        "description": "Hybrid cloud gateways, DC virtualization, backup & disaster recovery appliances.",
        "target_quarterly_revenue": 13000000.0
    },
    {
        "id": "div_soft_serv",
        "name": "Software & Services",
        "code": "SS",
        "description": "Enterprise productivity suites, IT service management, virtualization licenses, and annual maintenance contracts.",
        "target_quarterly_revenue": 10000000.0
    },
    {
        "id": "div_unif_comm",
        "name": "Unified Communications",
        "code": "UC",
        "description": "Video conferencing endpoints, IP telephony, smart meeting room hubs, and headsets.",
        "target_quarterly_revenue": 8000000.0
    }
]

SALES_REPS_DATA = [
    # Enterprise Computing
    {"id": "rep_ec_01", "name": "Vikram Malhotra", "email": "vikram.m@creativenewtech.com", "division_id": "div_ent_comp", "expertise": "HCI, Multi-socket Servers, SAN Storage", "region": "North", "quota_target": 7500000.0, "won_revenue": 4820000.0, "availability_status": "Available"},
    {"id": "rep_ec_02", "name": "Pooja Hegde", "email": "pooja.h@creativenewtech.com", "division_id": "div_ent_comp", "expertise": "Enterprise Storage, Backup Appliances, GPU Workstations", "region": "West", "quota_target": 7500000.0, "won_revenue": 5210000.0, "availability_status": "Available"},

    # Networking & Infrastructure
    {"id": "rep_ni_01", "name": "Rahul Deshmukh", "email": "rahul.d@creativenewtech.com", "division_id": "div_net_infra", "expertise": "Core/Access Switches, SD-WAN, Campus WiFi 6/7", "region": "West", "quota_target": 6000000.0, "won_revenue": 4150000.0, "availability_status": "Available"},
    {"id": "rep_ni_02", "name": "Kavita Rao", "email": "kavita.r@creativenewtech.com", "division_id": "div_net_infra", "expertise": "Data Center Fabric, Optical Networking, Load Balancers", "region": "South", "quota_target": 6000000.0, "won_revenue": 3900000.0, "availability_status": "Busy"},

    # Cybersecurity
    {"id": "rep_cs_01", "name": "Arjun Singhania", "email": "arjun.s@creativenewtech.com", "division_id": "div_cyber_sec", "expertise": "Next-Gen Firewalls, Zero Trust, Cloud Security Posture", "region": "North", "quota_target": 7000000.0, "won_revenue": 5600000.0, "availability_status": "Available"},
    {"id": "rep_cs_02", "name": "Sneha Iyer", "email": "sneha.i@creativenewtech.com", "division_id": "div_cyber_sec", "expertise": "EDR/XDR, Email Security, SOC Automation & SIEM", "region": "South", "quota_target": 7000000.0, "won_revenue": 4750000.0, "availability_status": "Available"},

    # Cloud & Data Centre
    {"id": "rep_cdc_01", "name": "Amitabh Sen", "email": "amitabh.s@creativenewtech.com", "division_id": "div_cloud_dc", "expertise": "Disaster Recovery as a Service, Hybrid Cloud, Kube Infrastructure", "region": "East", "quota_target": 6500000.0, "won_revenue": 4300000.0, "availability_status": "Available"},
    {"id": "rep_cdc_02", "name": "Neha Joshi", "email": "neha.j@creativenewtech.com", "division_id": "div_cloud_dc", "expertise": "DC Cooling/Power, Backup Storage, Multi-Cloud Orchestration", "region": "West", "quota_target": 6500000.0, "won_revenue": 3850000.0, "availability_status": "Available"},

    # Software & Services
    {"id": "rep_ss_01", "name": "Rohan Mehra", "email": "rohan.m@creativenewtech.com", "division_id": "div_soft_serv", "expertise": "Enterprise SaaS Licensing, Virtualization, ITSM Tools", "region": "North", "quota_target": 5000000.0, "won_revenue": 3200000.0, "availability_status": "Available"},
    {"id": "rep_ss_02", "name": "Divya Nair", "email": "divya.n@creativenewtech.com", "division_id": "div_soft_serv", "expertise": "Annual Maintenance Contracts, Cloud Subscriptions, DevOps Tools", "region": "South", "quota_target": 5000000.0, "won_revenue": 3450000.0, "availability_status": "On Leave"},

    # Unified Communications
    {"id": "rep_uc_01", "name": "Sanjay Verma", "email": "sanjay.v@creativenewtech.com", "division_id": "div_unif_comm", "expertise": "Smart Board Systems, Executive Telepresence, Acoustic Pods", "region": "North", "quota_target": 4000000.0, "won_revenue": 2900000.0, "availability_status": "Available"},
    {"id": "rep_uc_02", "name": "Ananya Pillai", "email": "ananya.p@creativenewtech.com", "division_id": "div_unif_comm", "expertise": "Teams/Zoom Room Kits, IP Phones, Enterprise Headsets", "region": "West", "quota_target": 4000000.0, "won_revenue": 2750000.0, "availability_status": "Available"},
]

PRODUCTS_DATA = [
    # Enterprise Computing
    {"id": "PRD-EC-01", "name": "PowerFlex Enterprise 2U Rack Server", "category": "Servers", "division_id": "div_ent_comp", "unit_price": 420000.0, "description": "Dual Intel Xeon Silver, 128GB DDR5 ECC RAM, NVMe hot-plug storage, dual 10GbE.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 19.5},
    {"id": "PRD-EC-02", "name": "ApexStore 48TB SAN Storage Array", "category": "Storage", "division_id": "div_ent_comp", "unit_price": 780000.0, "description": "Dual active-active controllers, 48TB raw NVMe/SAS hybrid, 16Gb Fibre Channel & iSCSI.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 21.0},
    {"id": "PRD-EC-03", "name": "HyperNode 3-Node HCI Cluster", "category": "Servers", "division_id": "div_ent_comp", "unit_price": 1450000.0, "description": "Turnkey hyperconverged infrastructure appliance with unified compute and software-defined storage.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 22.5},
    {"id": "PRD-EC-04", "name": "ProEdge AI Inference Workstation", "category": "Laptops and Desktops", "division_id": "div_ent_comp", "unit_price": 310000.0, "description": "High-end workstation with NVIDIA RTX 5000 Ada Generation GPU, 64GB ECC RAM for engineering.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 17.0},
    {"id": "PRD-EC-05", "name": "FleetBook Pro 15 Commercial Laptop", "category": "Laptops and Desktops", "division_id": "div_ent_comp", "unit_price": 85000.0, "description": "Mil-spec ruggedized enterprise laptop, Intel Core Ultra 7, 32GB RAM, vPro security suite.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 12.0},
    {"id": "PRD-EC-06", "name": "OptiDesk Micro Enterprise PC", "category": "Laptops and Desktops", "division_id": "div_ent_comp", "unit_price": 55000.0, "description": "Ultra compact desktop for call centres, trading floors, and corporate workstations.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 13.5},

    # Networking & Infrastructure
    {"id": "PRD-NI-01", "name": "NexusCore 48-Port PoE+ L3 Switch", "category": "Networking Equipment", "division_id": "div_net_infra", "unit_price": 240000.0, "description": "Stackable managed switch with 48x 1GbE PoE+ ports and 4x 10GbE SFP+ uplinks.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 18.0},
    {"id": "PRD-NI-02", "name": "AeroWave Wi-Fi 7 Enterprise AP", "category": "Networking Equipment", "division_id": "div_net_infra", "unit_price": 45000.0, "description": "Tri-band Wi-Fi 7 indoor access point with multi-gig uplink and cloud management console.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 20.0},
    {"id": "PRD-NI-03", "name": "EdgeConnect Enterprise SD-WAN Router", "category": "Networking Equipment", "division_id": "div_net_infra", "unit_price": 180000.0, "description": "Dual WAN router with dynamic path selection, integrated firewall, and 4G/5G failover.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 22.0},
    {"id": "PRD-NI-04", "name": "DataSpine 32-Port 100GbE Spine Switch", "category": "Networking Equipment", "division_id": "div_net_infra", "unit_price": 950000.0, "description": "Ultra-low latency data centre spine switch for East-West leaf-spine architectures.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 24.0},
    {"id": "PRD-NI-05", "name": "NetVision Network Performance Monitor", "category": "Networking Equipment", "division_id": "div_net_infra", "unit_price": 125000.0, "description": "Deep packet inspection appliance with real-time bandwidth anomaly detection.", "revenue_type": "Recurring", "recurring_annual_value": 35000.0, "margin_pct": 25.0},
    {"id": "PRD-NI-06", "name": "SmartPDU Rack Power Distribution Unit", "category": "Networking Equipment", "division_id": "div_net_infra", "unit_price": 38000.0, "description": "Monitored and switched rack PDU with environmental sensors and remote reboot.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 16.5},

    # Cybersecurity
    {"id": "PRD-CS-01", "name": "ShieldGate Next-Gen Firewall 2000", "category": "Cybersecurity", "division_id": "div_cyber_sec", "unit_price": 380000.0, "description": "10Gbps enterprise NGFW with deep SSL inspection, IPS/IDS, and threat intelligence sandboxing.", "revenue_type": "One-time", "recurring_annual_value": 75000.0, "margin_pct": 24.0},
    {"id": "PRD-CS-02", "name": "CyberPulse Managed EDR License Pack (100 Seats)", "category": "Cybersecurity", "division_id": "div_cyber_sec", "unit_price": 180000.0, "description": "Endpoint Detection and Response with 24/7 automated threat containment and forensics.", "revenue_type": "Subscription", "recurring_annual_value": 180000.0, "margin_pct": 28.0},
    {"id": "PRD-CS-03", "name": "ZeroTrust Secure Access Gateway (ZTNA)", "category": "Cybersecurity", "division_id": "div_cyber_sec", "unit_price": 220000.0, "description": "Context-aware remote access perimeter replacing legacy VPNs with microsegmentation.", "revenue_type": "Subscription", "recurring_annual_value": 90000.0, "margin_pct": 26.5},
    {"id": "PRD-CS-04", "name": "EmailGuard AI Phishing & Malware Defense", "category": "Cybersecurity", "division_id": "div_cyber_sec", "unit_price": 110000.0, "description": "Cloud-native email security with behavioral natural language phishing analysis.", "revenue_type": "Subscription", "recurring_annual_value": 110000.0, "margin_pct": 30.0},
    {"id": "PRD-CS-05", "name": "VulnScan Automated Vulnerability Management", "category": "Cybersecurity", "division_id": "div_cyber_sec", "unit_price": 140000.0, "description": "Continuous asset discovery, CVE assessment, and automated patch prioritization.", "revenue_type": "Recurring", "recurring_annual_value": 60000.0, "margin_pct": 27.0},
    {"id": "PRD-CS-06", "name": "LogMatrix Cloud SIEM & Threat Intelligence", "category": "Cybersecurity", "division_id": "div_cyber_sec", "unit_price": 320000.0, "description": "Centralized compliance logging, MITRE ATT&CK correlation, and audit report generation.", "revenue_type": "Subscription", "recurring_annual_value": 160000.0, "margin_pct": 29.0},

    # Cloud & Data Centre
    {"id": "PRD-CDC-01", "name": "CloudVault Enterprise Backup Appliance", "category": "Data Centre Solutions", "division_id": "div_cloud_dc", "unit_price": 520000.0, "description": "Immutable deduplicating backup appliance with direct S3 cloud tiering.", "revenue_type": "One-time", "recurring_annual_value": 85000.0, "margin_pct": 23.0},
    {"id": "PRD-CDC-02", "name": "HybridGate Cloud Storage Bridge", "category": "Cloud Infrastructure", "division_id": "div_cloud_dc", "unit_price": 260000.0, "description": "Local cache appliance providing low-latency NFS/SMB access to multi-cloud object stores.", "revenue_type": "One-time", "recurring_annual_value": 45000.0, "margin_pct": 20.0},
    {"id": "PRD-CDC-03", "name": "Resilix DR-as-a-Service Annual Node", "category": "Cloud Infrastructure", "division_id": "div_cloud_dc", "unit_price": 340000.0, "description": "Automated disaster recovery replication with 15-minute RTO and 1-hour RPO guarantees.", "revenue_type": "Subscription", "recurring_annual_value": 340000.0, "margin_pct": 32.0},
    {"id": "PRD-CDC-04", "name": "EcoChill Smart Precision Air Conditioner (15kW)", "category": "Data Centre Solutions", "division_id": "div_cloud_dc", "unit_price": 620000.0, "description": "In-row inverter cooling unit with dynamic airflow management for server rooms.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 18.5},
    {"id": "PRD-CDC-05", "name": "PowerShield 3-Phase 30kVA Modular UPS", "category": "Data Centre Solutions", "division_id": "div_cloud_dc", "unit_price": 480000.0, "description": "Online double-conversion UPS with lithium-ion battery modules and remote SNMP monitoring.", "revenue_type": "One-time", "recurring_annual_value": 30000.0, "margin_pct": 17.5},
    {"id": "PRD-CDC-06", "name": "ContainerOps Hybrid Kubernetes Platform", "category": "Cloud Infrastructure", "division_id": "div_cloud_dc", "unit_price": 290000.0, "description": "Enterprise Kubernetes distribution for air-gapped on-premise and multi-cloud clusters.", "revenue_type": "Subscription", "recurring_annual_value": 150000.0, "margin_pct": 28.0},

    # Software & Services
    {"id": "PRD-SS-01", "name": "OmniSuite Enterprise Office 365 50-Seat Pack", "category": "Software Licensing", "division_id": "div_soft_serv", "unit_price": 175000.0, "description": "Full cloud productivity suite with Exchange, SharePoint, Teams, and Copilot AI.", "revenue_type": "Subscription", "recurring_annual_value": 175000.0, "margin_pct": 14.0},
    {"id": "PRD-SS-02", "name": "VM-VirtualSuite Data Center License", "category": "Software Licensing", "division_id": "div_soft_serv", "unit_price": 380000.0, "description": "Enterprise hypervisor cluster license with live vMotion and distributed switch control.", "revenue_type": "One-time", "recurring_annual_value": 75000.0, "margin_pct": 19.0},
    {"id": "PRD-SS-03", "name": "ServiceDesk Pro ITIL Management Suite", "category": "Software Licensing", "division_id": "div_soft_serv", "unit_price": 160000.0, "description": "Incident, problem, change, and IT asset management portal with automated SLAs.", "revenue_type": "Subscription", "recurring_annual_value": 120000.0, "margin_pct": 25.0},
    {"id": "PRD-SS-04", "name": "Comprehensive 24/7 Hardware AMC (Level 3)", "category": "IT Services", "division_id": "div_soft_serv", "unit_price": 240000.0, "description": "4-hour onsite response SLA, spare parts inventory guarantee, and quarterly health checks.", "revenue_type": "Recurring", "recurring_annual_value": 240000.0, "margin_pct": 35.0},
    {"id": "PRD-SS-05", "name": "Data Migration & Cloud Onboarding Service", "category": "IT Services", "division_id": "div_soft_serv", "unit_price": 190000.0, "description": "Professional engineering package for zero-downtime server and database cutover.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 38.0},
    {"id": "PRD-SS-06", "name": "Annual Compliance & Pen-Testing Audit Pack", "category": "IT Services", "division_id": "div_soft_serv", "unit_price": 220000.0, "description": "Third-party VAPT security assessment with CERT-In certification preparation.", "revenue_type": "Recurring", "recurring_annual_value": 220000.0, "margin_pct": 42.0},

    # Unified Communications
    {"id": "PRD-UC-01", "name": "ConferencePro 4K Video Bar with AI Mic Array", "category": "Unified Communications", "division_id": "div_unif_comm", "unit_price": 165000.0, "description": "All-in-one boardroom video bar with motorized PTZ auto-framing and acoustic noise fencing.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 21.0},
    {"id": "PRD-UC-02", "name": "TouchHub 65-Inch Interactive Boardroom Display", "category": "Unified Communications", "division_id": "div_unif_comm", "unit_price": 280000.0, "description": "4K capacitive touch whiteboard with integrated PC module, wireless casting, and pen stylus.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 19.0},
    {"id": "PRD-UC-03", "name": "VoiceLine Gigabit Color IP Executive Phone", "category": "Unified Communications", "division_id": "div_unif_comm", "unit_price": 18500.0, "description": "16-line IP telephone with 4.3 inch color LCD, Bluetooth headset pairing, and PoE support.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 16.0},
    {"id": "PRD-UC-04", "name": "AcousticSpace 2-Person Soundproof Meeting Pod", "category": "Unified Communications", "division_id": "div_unif_comm", "unit_price": 350000.0, "description": "Plug-and-play modular office acoustic booth with integrated ventilation and power outlets.", "revenue_type": "One-time", "recurring_annual_value": 0.0, "margin_pct": 26.0},
    {"id": "PRD-UC-05", "name": "CommLink Cloud PBX Trunk (50 Channels)", "category": "Unified Communications", "division_id": "div_unif_comm", "unit_price": 95000.0, "description": "Managed SIP trunking solution with unlimited domestic calling and web management console.", "revenue_type": "Subscription", "recurring_annual_value": 95000.0, "margin_pct": 31.0},
]

# Set compatible products logic
for p in PRODUCTS_DATA:
    pid = p["id"]
    category = p["category"]
    compat = []
    if category == "Servers":
        compat = ["PRD-EC-02", "PRD-NI-01", "PRD-CS-01", "PRD-CDC-01", "PRD-SS-02", "PRD-SS-04"]
    elif category == "Storage":
        compat = ["PRD-EC-01", "PRD-EC-03", "PRD-CDC-01", "PRD-CDC-02", "PRD-SS-04"]
    elif category == "Networking Equipment":
        compat = ["PRD-CS-01", "PRD-CS-03", "PRD-EC-01", "PRD-NI-02", "PRD-NI-05", "PRD-UC-01"]
    elif category == "Cybersecurity":
        compat = ["PRD-NI-01", "PRD-NI-03", "PRD-CS-02", "PRD-CS-06", "PRD-SS-06", "PRD-CDC-01"]
    elif category == "Laptops and Desktops":
        compat = ["PRD-CS-02", "PRD-CS-04", "PRD-SS-01", "PRD-NI-02", "PRD-UC-03"]
    elif category == "Unified Communications":
        compat = ["PRD-NI-01", "PRD-NI-02", "PRD-SS-01", "PRD-UC-05"]
    elif category in ["Data Centre Solutions", "Cloud Infrastructure"]:
        compat = ["PRD-EC-01", "PRD-EC-02", "PRD-NI-04", "PRD-CS-01", "PRD-SS-04"]
    else:
        compat = ["PRD-EC-01", "PRD-CS-02", "PRD-NI-01"]
    
    p["compatible_products"] = json.dumps([c for c in compat if c != pid])
    p["target_industries"] = json.dumps(["IT Services", "BFSI", "Healthcare", "Manufacturing", "Retail", "Telecommunications"])

COMPANY_NAME_PREFIXES = [
    "TechNova", "Apex", "Zenith", "Bharat", "Indus", "Kalyani", "Reliance", "Tata",
    "Maxima", "CyberShield", "InfoSpectra", "BlueStar", "Crestview", "Vanguard", "Prism",
    "Nexus", "Sovereign", "OmniSys", "Quantum", "AlphaCore", "Metropolis", "Synergy",
    "Pinnacle", "Aegis", "Equinox", "Paramount", "Horizon", "Sterling", "Starlight", "Vertex"
]
COMPANY_NAME_SUFFIXES = [
    "Technologies", "Solutions Pvt Ltd", "Systems Limited", "Global Infotech", "Digital Labs",
    "Industries Ltd", "Financial Services", "Healthcare Systems", "Engineering Corp",
    "Enterprises", "Logistics Ltd", "Networks", "Consulting Group", "Capital Advisors",
    "Biotech Corp", "Software Solutions"
]

INDUSTRIES = [
    "IT Services", "Banking and Financial Services", "Healthcare", "Education",
    "Manufacturing", "Retail", "Government", "Telecommunications"
]

LOCATIONS = [
    "Mumbai", "Bengaluru", "Delhi NCR", "Hyderabad", "Pune", "Chennai", "Ahmedabad", "Kolkata"
]

COMPANY_SIZES = [
    ("SMB", 50, 200, 2500000.0, 7500000.0),
    ("Mid-Market", 200, 800, 8000000.0, 25000000.0),
    ("Enterprise", 800, 3000, 30000000.0, 80000000.0),
    ("Large Enterprise", 3000, 15000, 90000000.0, 250000000.0)
]

def generate_synthetic_data():
    print("=" * 60)
    print("AccountIQ - Generating Comprehensive Synthetic Dataset")
    print("=" * 60)

    # 1. Reset Database
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    # 2. Insert Divisions
    print("[1/8] Inserting Divisions...")
    for d in DIVISIONS_DATA:
        div_obj = Division(**d)
        db.add(div_obj)
    db.commit()

    # 3. Insert Sales Representatives
    print("[2/8] Inserting Sales Representatives...")
    for r in SALES_REPS_DATA:
        rep_obj = SalesRepresentative(**r)
        db.add(rep_obj)
    db.commit()

    # 4. Insert Products
    print("[3/8] Inserting Products...")
    for p in PRODUCTS_DATA:
        prod_obj = Product(**p)
        db.add(prod_obj)
    db.commit()

    # 5. Generate 150 Customers with intentional data quality variations
    print("[4/8] Generating 150 B2B Customers...")
    customers_list = []
    used_names = set()
    sales_rep_ids = [r["id"] for r in SALES_REPS_DATA]
    division_ids = [d["id"] for d in DIVISIONS_DATA]

    # Pre-select reps by division map
    reps_by_div = {}
    for r in SALES_REPS_DATA:
        reps_by_div.setdefault(r["division_id"], []).append(r["id"])

    data_issues = []

    for i in range(1, 151):
        cid = f"CUST-{1000 + i}"
        prefix = random.choice(COMPANY_NAME_PREFIXES)
        suffix = random.choice(COMPANY_NAME_SUFFIXES)
        name = f"{prefix} {suffix}"
        if name in used_names:
            name = f"{prefix} {suffix} #{i}"
        used_names.add(name)

        ind = random.choice(INDUSTRIES)
        loc = random.choice(LOCATIONS)
        size_choice = random.choices(COMPANY_SIZES, weights=[0.25, 0.45, 0.20, 0.10])[0]
        size_label, emp_min, emp_max, bud_min, bud_max = size_choice
        emp_count = random.randint(emp_min, emp_max)
        it_budget = round(random.uniform(bud_min, bud_max), -4)

        if size_label in ["Enterprise", "Large Enterprise"]:
            seg = "Strategic Tier 1"
        elif size_label == "Mid-Market":
            seg = "Growth Tier 2"
        else:
            seg = "Standard Tier 3"

        div_id = random.choice(division_ids)
        rep_id = random.choice(reps_by_div[div_id])
        rel_status = random.choices(["Active", "Expanding", "At Risk", "Dormant"], weights=[0.60, 0.25, 0.10, 0.05])[0]
        credit = random.choices(["AAA", "AA", "A", "BBB"], weights=[0.3, 0.4, 0.2, 0.1])[0]

        # Introduce realistic data quality issues for 12 records
        if i in [14, 27, 43, 62]:
            # Inconsistent naming (lowercase, trailing spaces, abbreviations)
            orig = name
            name = f"  {name.lower()} (India)  "
            data_issues.append({
                "issue_type": "Inconsistent Naming",
                "entity_type": "Customer",
                "entity_id": cid,
                "description": f"Customer name contained irregular casing and leading/trailing whitespace: '{orig}'",
                "original_value": name,
                "cleaned_value": orig,
                "is_resolved": True
            })
        elif i in [55, 88, 112]:
            # Missing optional field (budget temporarily set to 0 or missing credit)
            orig_budget = it_budget
            it_budget = 0.0
            data_issues.append({
                "issue_type": "Missing Field",
                "entity_type": "Customer",
                "entity_id": cid,
                "description": f"Customer IT budget was missing or null; imputed via industry '{ind}' & size '{size_label}' benchmark.",
                "original_value": "0.0",
                "cleaned_value": str(orig_budget),
                "is_resolved": True
            })
            it_budget = orig_budget  # keep imputed value in db

        cust = Customer(
            id=cid,
            company_name=name.strip(),
            industry=ind,
            location=loc,
            company_size=size_label,
            employee_count=emp_count,
            annual_it_budget=it_budget,
            customer_segment=seg,
            assigned_rep_id=rep_id,
            assigned_division_id=div_id,
            total_historical_spend=0.0,
            last_purchase_date=None,
            purchase_count=0,
            relationship_status=rel_status,
            credit_rating=credit,
            created_at=datetime.utcnow() - timedelta(days=random.randint(180, 720))
        )
        customers_list.append(cust)
        db.add(cust)
    
    # Add duplicate customer issue simulation
    data_issues.append({
        "issue_type": "Duplicate Customer",
        "entity_type": "Customer",
        "entity_id": "CUST-1044",
        "description": "Detected near-duplicate entity: 'Bharat Precision Engineering Ltd' matched with 'Bharat Precision Engineering Limited'. Cleaned by master record consolidation.",
        "original_value": "Bharat Precision Engineering Ltd (ID: CUST-1044)",
        "cleaned_value": "Bharat Precision Engineering Limited (Master ID: CUST-1012)",
        "is_resolved": True
    })

    for iss in data_issues:
        db.add(DataQualityIssue(**iss))

    db.commit()

    # 6. Generate 1,500 Purchase Records
    print("[5/8] Generating 1,500 Purchase Records...")
    all_products = db.query(Product).all()
    prod_map = {p.id: p for p in all_products}
    prod_ids_by_cat = {}
    for p in all_products:
        prod_ids_by_cat.setdefault(p.category, []).append(p.id)

    purchases_list = []
    cust_stats = {c.id: {"spend": 0.0, "count": 0, "last_date": None} for c in customers_list}

    # Ensure each customer gets at least 3 to 18 purchases
    purchase_counter = 1
    start_date = date(2024, 6, 1)
    end_date = date(2026, 11, 25)
    days_range = (end_date - start_date).days

    for cust in customers_list:
        # Determine number of purchases based on size
        if cust.company_size == "Large Enterprise":
            num_purchases = random.randint(14, 25)
        elif cust.company_size == "Enterprise":
            num_purchases = random.randint(10, 18)
        elif cust.company_size == "Mid-Market":
            num_purchases = random.randint(6, 12)
        else:
            num_purchases = random.randint(3, 8)

        # Primary categories preference based on industry
        if cust.industry in ["Banking and Financial Services", "IT Services"]:
            preferred_cats = ["Servers", "Cybersecurity", "Networking Equipment", "Software Licensing"]
        elif cust.industry in ["Healthcare", "Manufacturing"]:
            preferred_cats = ["Laptops and Desktops", "Data Centre Solutions", "Servers", "IT Services"]
        else:
            preferred_cats = ["Laptops and Desktops", "Networking Equipment", "Unified Communications"]

        for _ in range(num_purchases):
            if purchase_counter > 1550:
                break
            # Choose product (80% from preferred, 20% random)
            if random.random() < 0.8 and preferred_cats:
                cat = random.choice(preferred_cats)
                pid = random.choice(prod_ids_by_cat.get(cat, list(prod_map.keys())))
            else:
                pid = random.choice(list(prod_map.keys()))

            product = prod_map[pid]
            p_date = start_date + timedelta(days=random.randint(0, days_range))
            
            # Quantity depending on product unit price
            if product.unit_price > 500000:
                qty = random.randint(1, 3)
            elif product.unit_price > 100000:
                qty = random.randint(1, 8)
            else:
                qty = random.randint(5, 40)

            total_val = round(qty * product.unit_price, 2)

            pur = Purchase(
                id=f"PUR-{5000 + purchase_counter}",
                customer_id=cust.id,
                product_id=product.id,
                purchase_date=p_date,
                quantity=qty,
                unit_price=product.unit_price,
                total_value=total_val,
                invoice_number=f"INV-2026-{8000 + purchase_counter}",
                status="Completed"
            )
            purchases_list.append(pur)
            db.add(pur)

            # Update stats
            cust_stats[cust.id]["spend"] += total_val
            cust_stats[cust.id]["count"] += 1
            if cust_stats[cust.id]["last_date"] is None or p_date > cust_stats[cust.id]["last_date"]:
                cust_stats[cust.id]["last_date"] = p_date

            purchase_counter += 1

    # Update customers with calculated spend
    for cust in customers_list:
        c_stat = cust_stats[cust.id]
        cust.total_historical_spend = round(c_stat["spend"], 2)
        cust.purchase_count = c_stat["count"]
        cust.last_purchase_date = c_stat["last_date"]

    db.commit()

    # 7. Generate 500 Customer Interactions
    print("[6/8] Generating 500 Customer Interactions...")
    INTERACTION_TYPES = [
        "Quarterly Business Review", "Technical Architecture Review",
        "Executive Strategy Call", "Support Ticket Escalation",
        "Product Demonstration", "Annual Contract Renewal Discussion",
        "Onsite Infrastructure Assessment"
    ]
    INTENTS = [
        "Branch Expansion Infrastructure", "Zero-Trust Security Audit Readiness",
        "Hybrid Cloud Migration Strategy", "Hardware Refresh Planning 2027",
        "Data Centre Power & Cooling Upgrade", "VoIP & Video Conferencing Modernization",
        "Disaster Recovery & Ransomware Protection", "Annual IT Budget Allocations"
    ]

    for i in range(1, 501):
        c = random.choice(customers_list)
        itype = random.choice(INTERACTION_TYPES)
        intent = random.choice(INTENTS)
        int_date = date(2025, 1, 1) + timedelta(days=random.randint(0, 680))
        sentiment = random.choices(["Positive", "Neutral", "Urgent"], weights=[0.55, 0.35, 0.10])[0]

        desc = (
            f"Discussed {intent.lower()} during {itype.lower()} with the IT Director and Infrastructure Lead. "
            f"Customer indicated urgency around upcoming project milestones and expressed interest in compatible turn-key bundles."
        )

        db.add(CustomerInteraction(
            id=f"INT-{2000 + i}",
            customer_id=c.id,
            interaction_type=itype,
            date=int_date,
            description=desc,
            detected_intent=intent,
            sentiment=sentiment
        ))
    db.commit()

    # 8. Generate 150 Business Signals
    print("[7/8] Generating 150 Business Signals...")
    SIGNAL_TYPES = [
        ("Branch Expansion", "Customer announced opening 4 new regional branches across Tier-2 cities in Western and Southern India."),
        ("Headcount Growth", "Customer headcount expanded by over 35% in Q3, triggering immediate endpoint and networking bandwidth requirements."),
        ("Cybersecurity Mandate", "Board mandated ISO 27001 & SOC 2 compliance readiness with stringent zero-trust endpoint access audit."),
        ("Cloud Migration", "Initiated migration of on-premises monolithic workloads to hybrid AWS/Azure private cloud environment."),
        ("Data Center Modernization", "Existing server racks reaching end-of-service lifecycle; RFP anticipated for high-density HCI compute."),
        ("Remote Work Upgrade", "Management announced permanent hybrid work model, requiring standardized corporate video bars and cloud PBX.")
    ]

    for i in range(1, 151):
        c = random.choice(customers_list)
        stype, sdesc = random.choice(SIGNAL_TYPES)
        sig_date = date(2026, 1, 1) + timedelta(days=random.randint(0, 320))
        conf = round(random.uniform(0.78, 0.96), 2)
        stat = random.choices(["Active", "Addressed", "Active"], weights=[0.7, 0.2, 0.1])[0]

        db.add(BusinessSignal(
            id=f"SIG-{3000 + i}",
            customer_id=c.id,
            signal_type=stype,
            description=f"{sdesc} Relevant for {c.company_name} ({c.industry}).",
            date_detected=sig_date,
            confidence=conf,
            status=stat
        ))
    db.commit()

    # 9. Insert Six-Month Pilot Metrics
    print("[8/8] Inserting Pilot Benchmark & Tracking Metrics...")
    PILOT_METRICS_DATA = [
        {
            "id": "PILOT-01",
            "metric_name": "Cross-Sell Revenue",
            "category": "Revenue",
            "baseline_value": 42.5,
            "target_value": 95.0,
            "current_value": 78.4,
            "unit": "Lakhs INR",
            "month_trends": json.dumps([42.5, 48.0, 56.5, 64.0, 71.2, 78.4]),
            "status": "On Track",
            "description": "Total monthly revenue originating from AI cross-selling recommendations across non-primary divisions."
        },
        {
            "id": "PILOT-02",
            "metric_name": "Upsell Revenue",
            "category": "Revenue",
            "baseline_value": 35.0,
            "target_value": 65.0,
            "current_value": 58.2,
            "unit": "Lakhs INR",
            "month_trends": json.dumps([35.0, 39.2, 44.0, 49.5, 54.0, 58.2]),
            "status": "On Track",
            "description": "Revenue generated from upgrading existing customer products to higher-tier solutions and multi-year warranties."
        },
        {
            "id": "PILOT-03",
            "metric_name": "Integrated Solution Revenue",
            "category": "Revenue",
            "baseline_value": 18.0,
            "target_value": 60.0,
            "current_value": 52.8,
            "unit": "Lakhs INR",
            "month_trends": json.dumps([18.0, 24.5, 31.0, 39.0, 46.5, 52.8]),
            "status": "Exceeding",
            "description": "Revenue derived from bundled multi-division technology solution packages (e.g., HCI + Security + Backup)."
        },
        {
            "id": "PILOT-04",
            "metric_name": "Annual Recurring Revenue (ARR)",
            "category": "Revenue",
            "baseline_value": 28.0,
            "target_value": 55.0,
            "current_value": 46.5,
            "unit": "Lakhs INR",
            "month_trends": json.dumps([28.0, 31.5, 35.0, 39.0, 43.0, 46.5]),
            "status": "On Track",
            "description": "Recurring subscription and AMC revenue attached to hardware shipments."
        },
        {
            "id": "PILOT-05",
            "metric_name": "Revenue Per Customer Account",
            "category": "Efficiency",
            "baseline_value": 6.8,
            "target_value": 11.5,
            "current_value": 9.7,
            "unit": "Lakhs INR",
            "month_trends": json.dumps([6.8, 7.3, 7.9, 8.6, 9.2, 9.7]),
            "status": "On Track",
            "description": "Average annualized gross billing per active customer account."
        },
        {
            "id": "PILOT-06",
            "metric_name": "Opportunity Acceptance Rate",
            "category": "Adoption",
            "baseline_value": 32.0,
            "target_value": 65.0,
            "current_value": 58.5,
            "unit": "%",
            "month_trends": json.dumps([32.0, 38.0, 44.5, 50.0, 54.5, 58.5]),
            "status": "On Track",
            "description": "Percentage of AI-detected sales opportunities formally accepted by sales representatives."
        },
        {
            "id": "PILOT-07",
            "metric_name": "Opportunity Win / Conversion Rate",
            "category": "Efficiency",
            "baseline_value": 14.5,
            "target_value": 28.0,
            "current_value": 24.8,
            "unit": "%",
            "month_trends": json.dumps([14.5, 16.8, 19.0, 21.5, 23.2, 24.8]),
            "status": "On Track",
            "description": "Proportion of pursued opportunities reaching 'Won' status."
        },
        {
            "id": "PILOT-08",
            "metric_name": "Average Sales Cycle Duration",
            "category": "Efficiency",
            "baseline_value": 54.0,
            "target_value": 35.0,
            "current_value": 38.0,
            "unit": "Days",
            "month_trends": json.dumps([54.0, 50.0, 46.5, 43.0, 40.5, 38.0]),
            "status": "On Track",
            "description": "Mean elapsed calendar days from initial opportunity detection to signed commercial order."
        },
        {
            "id": "PILOT-09",
            "metric_name": "Sales Rep Platform Adoption",
            "category": "Adoption",
            "baseline_value": 25.0,
            "target_value": 85.0,
            "current_value": 81.0,
            "unit": "%",
            "month_trends": json.dumps([25.0, 42.0, 58.0, 68.0, 76.0, 81.0]),
            "status": "On Track",
            "description": "Percentage of active field sales reps logging in and updating opportunity stages weekly."
        },
        {
            "id": "PILOT-10",
            "metric_name": "Opportunity Routing Time",
            "category": "Operational",
            "baseline_value": 72.0,
            "target_value": 4.0,
            "current_value": 2.5,
            "unit": "Hours",
            "month_trends": json.dumps([72.0, 48.0, 24.0, 10.0, 4.5, 2.5]),
            "status": "Exceeding",
            "description": "Average hours to route and assign newly identified cross-sell opportunities to the optimal salesperson."
        }
    ]

    for m in PILOT_METRICS_DATA:
        db.add(PilotMetric(**m))
    db.commit()

    # 10. Export Data to CSV files in data/
    print("[Export] Exporting synthetic datasets to data/*.csv...")
    data_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data"))
    os.makedirs(data_dir, exist_ok=True)

    # Export Customers
    cust_rows = [{
        "id": c.id, "company_name": c.company_name, "industry": c.industry,
        "location": c.location, "company_size": c.company_size, "employee_count": c.employee_count,
        "annual_it_budget": c.annual_it_budget, "customer_segment": c.customer_segment,
        "assigned_rep_id": c.assigned_rep_id, "assigned_division_id": c.assigned_division_id,
        "total_historical_spend": c.total_historical_spend, "last_purchase_date": str(c.last_purchase_date),
        "purchase_count": c.purchase_count, "relationship_status": c.relationship_status
    } for c in customers_list]
    pd.DataFrame(cust_rows).to_csv(os.path.join(data_dir, "customers.csv"), index=False)

    # Export Products
    pd.DataFrame(PRODUCTS_DATA).to_csv(os.path.join(data_dir, "products.csv"), index=False)

    # Export Purchases
    pur_rows = [{
        "id": p.id, "customer_id": p.customer_id, "product_id": p.product_id,
        "purchase_date": str(p.purchase_date), "quantity": p.quantity,
        "unit_price": p.unit_price, "total_value": p.total_value,
        "invoice_number": p.invoice_number, "status": p.status
    } for p in purchases_list]
    pd.DataFrame(pur_rows).to_csv(os.path.join(data_dir, "purchases.csv"), index=False)

    # Export Interactions
    int_records = db.query(CustomerInteraction).all()
    int_rows = [{
        "id": i.id, "customer_id": i.customer_id, "interaction_type": i.interaction_type,
        "date": str(i.date), "description": i.description, "detected_intent": i.detected_intent,
        "sentiment": i.sentiment
    } for i in int_records]
    pd.DataFrame(int_rows).to_csv(os.path.join(data_dir, "interactions.csv"), index=False)

    # Export Business Signals
    sig_records = db.query(BusinessSignal).all()
    sig_rows = [{
        "id": s.id, "customer_id": s.customer_id, "signal_type": s.signal_type,
        "description": s.description, "date_detected": str(s.date_detected),
        "confidence": s.confidence, "status": s.status
    } for s in sig_records]
    pd.DataFrame(sig_rows).to_csv(os.path.join(data_dir, "business_signals.csv"), index=False)

    # Export Pilot Metrics
    pd.DataFrame(PILOT_METRICS_DATA).to_csv(os.path.join(data_dir, "pilot_metrics.csv"), index=False)

    db.close()
    print("=" * 60)
    print("Synthetic database initialized and CSV exports generated successfully!")
    print(f"Total Customers: {len(customers_list)}")
    print(f"Total Products: {len(PRODUCTS_DATA)}")
    print(f"Total Purchases: {len(purchases_list)}")
    print(f"Total Interactions: {len(int_records)}")
    print(f"Total Signals: {len(sig_records)}")
    print(f"Total Data Quality Issues Logged: {len(data_issues)}")
    print("=" * 60)

if __name__ == "__main__":
    generate_synthetic_data()
