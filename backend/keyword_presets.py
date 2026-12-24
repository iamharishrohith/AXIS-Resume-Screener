"""
Keyword Presets & Master Taxonomy Service
Provides 20+ Enterprise Role Presets and 12,000+ Keywords
"""

import json
import os
from typing import Dict, List, Any

BASE_DIR = os.path.dirname(__file__)
TAXONOMY_10K_PATH = os.path.join(BASE_DIR, "taxonomy_10k.json")

# Load 12,000+ Keyword Taxonomy
with open(TAXONOMY_10K_PATH, "r", encoding="utf-8") as f:
    TAXONOMY_10K: Dict[str, List[str]] = json.load(f)

ALL_KEYWORDS_10K: List[str] = sorted(list(set(
    keyword for synonyms in TAXONOMY_10K.values() for keyword in synonyms
)))

# Role Presets Dictionary for Instant Requisition Creation
ROLE_PRESETS: List[Dict[str, Any]] = [
    {
        "id": "ai-ml-lead",
        "title": "Lead AI/ML Engineer",
        "min_experience_years": 5.0,
        "must_have_skills": [
            "pytorch", "deep learning", "transformers", "llm", "python",
            "fastapi", "vector database", "rag", "docker", "kubernetes"
        ],
        "nice_to_have_skills": [
            "deepspeed", "triton", "tensorrt", "vllm", "lora",
            "weights & biases", "mlflow", "onnx", "langgraph", "cuda"
        ],
        "description": "Lead the design, distributed pre-training, fine-tuning, and production deployment of transformer architectures, LLMs, and high-throughput RAG pipelines with sub-40ms serving latencies.",
        "preset_category": "Engineering & AI"
    },
    {
        "id": "fullstack-lead",
        "title": "Senior Full-Stack Engineer",
        "department": "Engineering",
        "min_experience_years": 4.0,
        "must_have_skills": [
            "react", "next.js", "typescript", "node.js", "tailwind css",
            "postgresql", "rest api", "graphql", "docker", "git"
        ],
        "nice_to_have_skills": [
            "redis", "prisma", "websockets", "trpc", "zustand",
            "vite", "jest", "playwright", "aws", "turborepo"
        ],
        "description": "Architect modern web applications end-to-end with high-fidelity interactive UIs, robust type-safe backend microservices, resilient database schemas, and seamless CI/CD delivery.",
        "preset_category": "Engineering & AI"
    },
    {
        "id": "backend-architect",
        "title": "Senior Backend & Distributed Systems Architect",
        "department": "Engineering",
        "min_experience_years": 6.0,
        "must_have_skills": [
            "golang", "python", "postgresql", "kafka", "redis",
            "microservices", "docker", "kubernetes", "grpc", "distributed systems"
        ],
        "nice_to_have_skills": [
            "rust", "cassandra", "elasticsearch", "rabbitmq", "aws",
            "opentelemetry", "clickhouse", "envoy", "vault", "consul"
        ],
        "description": "Architect high-throughput, fault-tolerant distributed systems, event-driven streaming pipelines, consensus-driven microservices, and multi-region database clusters with sub-millisecond latencies.",
        "preset_category": "Engineering & AI"
    },
    {
        "id": "devops-sre-lead",
        "title": "Cloud Infrastructure & DevOps / SRE Lead",
        "department": "DevOps / Infrastructure",
        "min_experience_years": 5.0,
        "must_have_skills": [
            "kubernetes", "docker", "terraform", "aws", "ci/cd",
            "linux", "prometheus", "grafana", "helm", "bash"
        ],
        "nice_to_have_skills": [
            "argocd", "ansible", "gcp", "azure", "istio",
            "datadog", "vault", "opentofu", "pagerduty", "fluxcd"
        ],
        "description": "Oversee enterprise cloud platform reliability, automated multi-cluster Kubernetes orchestration, GitOps deployment pipelines, infrastructure-as-code automation, and 99.99% uptime SLOs.",
        "preset_category": "Cloud & Infrastructure"
    },
    {
        "id": "data-platform-lead",
        "title": "Data Platform & Big Data Engineer",
        "department": "Data Engineering",
        "min_experience_years": 4.5,
        "must_have_skills": [
            "python", "sql", "apache spark", "apache kafka", "airflow",
            "snowflake", "databricks", "postgresql", "dbt", "docker"
        ],
        "nice_to_have_skills": [
            "flink", "iceberg", "delta lake", "bigquery", "redshift",
            "trino", "debezium", "prefect", "great expectations", "pyspark"
        ],
        "description": "Build petabyte-scale data lakes, real-time streaming ingestion pipelines, modern data warehouse models, automated data quality validations, and lineage tracking for business intelligence.",
        "preset_category": "Data & Analytics"
    },
    {
        "id": "cybersecurity-lead",
        "title": "Cybersecurity & InfoSec Analyst",
        "department": "Security",
        "min_experience_years": 4.0,
        "must_have_skills": [
            "siem", "incident response", "network security", "vulnerability assessment",
            "penetration testing", "owasp top 10", "firewalls", "iam", "cryptography", "wireshark"
        ],
        "nice_to_have_skills": [
            "splunk", "crowdstrike", "sentinelone", "burp suite", "snyk",
            "kali linux", "nessus", "soc 2", "iso 27001", "zero-trust"
        ],
        "description": "Protect enterprise digital assets, orchestrate 24/7 Security Operations Center monitoring, perform threat hunting and vulnerability assessments, conduct red/blue team exercises, and audit compliance.",
        "preset_category": "Security & Trust"
    },
    {
        "id": "embedded-hardware-lead",
        "title": "Senior Embedded Hardware & Firmware Engineer",
        "department": "Hardware",
        "min_experience_years": 4.0,
        "must_have_skills": [
            "embedded c", "c++", "microcontrollers", "arm cortex", "rtos",
            "freertos", "pcb design", "altium", "i2c", "spi", "uart"
        ],
        "nice_to_have_skills": [
            "verilog", "fpga", "stm32", "esp32", "can bus",
            "logic analyzer", "oscilloscope", "ble", "kicad", "zephyr"
        ],
        "description": "Design and validate high-speed multi-layer PCB hardware layouts, develop deterministic low-power RTOS firmware, implement peripheral communication protocols, and lead hardware bring-up.",
        "preset_category": "Hardware & Systems"
    },
    {
        "id": "mobile-apps-lead",
        "title": "Mobile Applications Architect (iOS & Android)",
        "department": "Mobile Engineering",
        "min_experience_years": 4.5,
        "must_have_skills": [
            "react native", "flutter", "swift", "kotlin", "typescript",
            "ios", "android", "rest api", "mobile ui/ux", "git"
        ],
        "nice_to_have_skills": [
            "swiftui", "jetpack compose", "expo", "redux", "sqlite",
            "fastlane", "push notifications", "in-app purchases", "biometrics", "xcode"
        ],
        "description": "Architect high-performance cross-platform and native mobile applications with fluid 60/120fps animations, robust offline caching, biometric security, and streamlined automated App Store releases.",
        "preset_category": "Mobile Engineering"
    },
    {
        "id": "sdet-qa-lead",
        "title": "QA Automation & Performance SDET",
        "department": "Quality Assurance",
        "min_experience_years": 3.5,
        "must_have_skills": [
            "playwright", "cypress", "selenium", "python", "javascript",
            "api testing", "postman", "ci/cd", "test automation", "git"
        ],
        "nice_to_have_skills": [
            "jmeter", "k6", "gatling", "appium", "cucumber",
            "bdd", "tdd", "sonarqube", "percy", "wiremock"
        ],
        "description": "Architect automated end-to-end testing frameworks, perform high-concurrency API and load testing, maintain comprehensive regression suites, and implement shift-left quality gates.",
        "preset_category": "Engineering & AI"
    },
    {
        "id": "blockchain-web3-lead",
        "title": "Blockchain & Web3 Protocol Developer",
        "department": "Web3 Engineering",
        "min_experience_years": 3.5,
        "must_have_skills": [
            "solidity", "ethereum", "smart contracts", "web3.js", "ethers.js",
            "typescript", "evm", "hardhat", "defi", "git"
        ],
        "nice_to_have_skills": [
            "rust", "foundry", "polygon", "arbitrum", "solana",
            "slither", "openzeppelin", "ipfs", "the graph", "zk-snarks"
        ],
        "description": "Author gas-optimized smart contracts, engineer decentralized finance protocols, implement multi-sig and governance frameworks, and audit decentralized application security on EVM networks.",
        "preset_category": "Web3 & Emerging Tech"
    },
    {
        "id": "bpo-ops-lead",
        "title": "BPO Team Lead - Customer Operations",
        "department": "Operations",
        "min_experience_years": 4.0,
        "must_have_skills": [
            "customer support", "team leadership", "crm", "sla management",
            "zendesk", "salesforce", "fcr improvement", "aht reduction", "csat", "kpo"
        ],
        "nice_to_have_skills": [
            "workforce management", "erlang c", "quality coaching", "speech analytics",
            "omnichannel support", "freshdesk", "zoho crm", "six sigma", "call calibration", "chat support"
        ],
        "description": "Direct high-velocity contact center operations across voice, email, and live chat queues; optimize SLA compliance, CSAT scores, and workforce capacity forecasting; and lead coaching programs.",
        "preset_category": "Operations & Support"
    },
    {
        "id": "product-manager-lead",
        "title": "Product Management & Agile Delivery Lead",
        "department": "Product",
        "min_experience_years": 4.5,
        "must_have_skills": [
            "product management", "agile", "scrum", "product roadmap", "user stories",
            "jira", "prd authoring", "kpi tracking", "stakeholder management", "mvp definition"
        ],
        "nice_to_have_skills": [
            "mixpanel", "amplitude", "a/b testing", "okrs", "confluence",
            "kanban", "design thinking", "product-led growth", "rice scoring", "customer discovery"
        ],
        "description": "Drive product strategy from discovery to launch, define product roadmaps and user stories, orchestrate cross-functional agile sprints, and run data-driven product experimentation to maximize retention.",
        "preset_category": "Product & Design"
    },
    {
        "id": "uiux-designer-lead",
        "title": "UI/UX & Product Designer",
        "department": "Design",
        "min_experience_years": 3.5,
        "must_have_skills": [
            "figma", "ui design", "ux design", "design systems", "wireframing",
            "prototyping", "user research", "responsive design", "typography", "wcag accessibility"
        ],
        "nice_to_have_skills": [
            "figjam", "interaction design", "micro-interactions", "motion design",
            "usability testing", "tokens studio", "sketch", "adobe xd", "lottie", "information architecture"
        ],
        "description": "Craft intuitive user journeys, high-fidelity responsive component design systems, interactive prototypes, and accessible visual interfaces grounded in quantitative user research.",
        "preset_category": "Product & Design"
    },
    {
        "id": "finance-analyst-lead",
        "title": "Finance & Corporate Accounting Analyst",
        "department": "Finance",
        "min_experience_years": 4.0,
        "must_have_skills": [
            "financial modeling", "financial analysis", "accounting", "general ledger",
            "balance sheet", "gaap", "variance analysis", "budgeting", "excel", "month-end close"
        ],
        "nice_to_have_skills": [
            "ifrs", "dcf valuation", "sap", "oracle netsuite", "taxation",
            "auditing", "sox compliance", "tally", "quickbooks", "cash flow modeling"
        ],
        "description": "Lead corporate financial planning, variance modeling, balance sheet reconciliation, month-end closes, CapEx/OpEx forecasting, statutory compliance audits, and investor valuation models.",
        "preset_category": "Finance & Legal"
    },
    {
        "id": "enterprise-sales-lead",
        "title": "Enterprise Sales & RevOps Lead",
        "department": "Sales",
        "min_experience_years": 4.5,
        "must_have_skills": [
            "b2b sales", "enterprise sales", "lead generation", "salesforce",
            "pipeline management", "contract negotiation", "client acquisition", "crm", "account management", "cold outreach"
        ],
        "nice_to_have_skills": [
            "hubspot", "gong.io", "meddic", "outreach.io", "zoominfo",
            "sales enablement", "churn reduction", "revenue operations", "qbr presentations", "value selling"
        ],
        "description": "Drive full-cycle enterprise B2B sales from qualification and solution discovery to contract negotiation, closing high-ACV multi-year enterprise contracts, and scaling revenue operations.",
        "preset_category": "Sales & Marketing"
    },
    {
        "id": "talent-acquisition-lead",
        "title": "Human Resources & Talent Acquisition Lead",
        "department": "People & HR",
        "min_experience_years": 4.0,
        "must_have_skills": [
            "talent acquisition", "technical recruiting", "full-cycle recruiting", "sourcing",
            "onboarding", "employee relations", "performance management", "linkedin recruiter", "ats", "interviewing"
        ],
        "nice_to_have_skills": [
            "workday", "greenhouse", "lever", "compensation benchmarking", "total rewards",
            "hris", "hr analytics", "employer branding", "dei initiatives", "labor compliance"
        ],
        "description": "Lead end-to-end technical recruiting campaigns, scale talent acquisition pipelines, conduct executive sourcing, design competitive compensation bands, and foster inclusive employee culture.",
        "preset_category": "Human Resources"
    },
    {
        "id": "biotech-lead",
        "title": "BioTech & Health Informatics Scientist",
        "department": "Life Sciences",
        "min_experience_years": 4.0,
        "must_have_skills": [
            "bioinformatics", "python", "genomics", "next-generation sequencing",
            "r", "clinical data", "blast", "molecular biology", "hipaa", "data analysis"
        ],
        "nice_to_have_skills": [
            "alphafold", "pymol", "rdkit", "molecular docking", "gatk",
            "cdisc", "hl7", "fhir", "medidata rave", "electronic health records"
        ],
        "description": "Execute computational biology and multi-omics sequencing analyses, model macromolecular structures and ligand interactions, and analyze clinical trial registries in compliance with HIPAA.",
        "preset_category": "Life Sciences & Health"
    },
    {
        "id": "supply-chain-lead",
        "title": "Supply Chain, Logistics & Procurement Lead",
        "department": "Supply Chain",
        "min_experience_years": 4.5,
        "must_have_skills": [
            "supply chain management", "procurement", "vendor management", "inventory management",
            "logistics", "erp", "s&op", "negotiation", "purchase orders", "cost reduction"
        ],
        "nice_to_have_skills": [
            "sap scm", "wms", "tms", "demand forecasting", "six sigma",
            "incoterms 2020", "lean manufacturing", "safety stock", "freight forwarding", "kaizen"
        ],
        "description": "Lead end-to-end strategic sourcing, supplier contract negotiations, global freight logistics, warehouse inventory optimization, and demand forecasting using enterprise ERP systems.",
        "preset_category": "Supply Chain & Ops"
    },
    {
        "id": "it-support-sysadmin",
        "title": "IT Support & Systems Administrator",
        "department": "Information Technology",
        "min_experience_years": 3.0,
        "must_have_skills": [
            "it support", "active directory", "windows server", "linux", "networking",
            "dns", "dhcp", "troubleshooting", "hardware maintenance", "servicenow"
        ],
        "nice_to_have_skills": [
            "microsoft intune", "azure ad", "powershell", "bash", "vpn",
            "jamf pro", "backup & recovery", "sccm", "office 365", "itil"
        ],
        "description": "Maintain enterprise IT infrastructure, manage Active Directory domain environments and hybrid cloud identities, resolve tier-1/2/3 hardware and network tickets, and deploy automated software patches.",
        "preset_category": "Information Technology"
    },
    {
        "id": "growth-marketing-lead",
        "title": "Digital Marketing & Growth Lead",
        "department": "Marketing",
        "min_experience_years": 4.0,
        "must_have_skills": [
            "digital marketing", "seo", "sem", "google ads", "content marketing",
            "social media marketing", "google analytics", "email marketing", "lead generation", "conversion optimization"
        ],
        "nice_to_have_skills": [
            "hubspot", "meta ads manager", "ga4", "semrush", "ahrefs",
            "marketing automation", "zapier", "copywriting", "a/b testing", "roas optimization"
        ],
        "description": "Drive multi-channel digital acquisition funnels across paid search, SEO content architecture, automated lifecycle email journeys, and landing page conversion rate optimization (CRO).",
        "preset_category": "Sales & Marketing"
    }
]

def search_keywords(query: str, limit: int = 25) -> List[str]:
    """Search through 12,000+ keywords with prefix and substring matching"""
    q = query.lower().strip()
    if not q:
        return ALL_KEYWORDS_10K[:limit]
    
    matches = [k for k in ALL_KEYWORDS_10K if k.startswith(q)]
    if len(matches) < limit:
        matches += [k for k in ALL_KEYWORDS_10K if q in k and not k.startswith(q)]
        
    return matches[:limit]
