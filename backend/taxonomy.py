"""
Universal Taxonomy & Ontology for Cross-Industry Resume Screening
Covers: Tech, AI/ML, Hardware/Embedded, BPO/Customer Support, Management/Operations, Finance, Sales/Marketing.
Also provides Transferable/Adjacent Skill Graph relationships to prevent blind spot rejections.
"""

from typing import Dict, List, Set

# Master canonical taxonomy mapped to recognized surface synonyms
UNIVERSAL_TAXONOMY: Dict[str, List[str]] = {
    # ==========================
    # 1. SOFTWARE & CLOUD TECH
    # ==========================
    "python": ["python", "python3", "py"],
    "javascript": ["javascript", "js", "ecmascript"],
    "typescript": ["typescript", "ts"],
    "react": ["react", "react.js", "reactjs", "react-dom"],
    "next.js": ["next.js", "nextjs", "next 14", "next 15", "next 16"],
    "vue": ["vue", "vue.js", "vuejs", "vue 3"],
    "angular": ["angular", "angularjs", "angular 2+"],
    "node.js": ["node", "node.js", "nodejs"],
    "fastapi": ["fastapi", "fast-api"],
    "django": ["django", "django-rest-framework", "drf"],
    "flask": ["flask"],
    "spring boot": ["spring boot", "springboot", "spring-framework", "spring"],
    "java": ["java", "core java", "j2ee", "openjdk"],
    "c++": ["c++", "cpp"],
    "c#": ["c#", "csharp", ".net", "dotnet"],
    "golang": ["golang", "go", "go-lang"],
    "rust": ["rust", "rustlang"],
    "sql": ["sql", "t-sql", "pl/sql", "ansi-sql"],
    "postgresql": ["postgresql", "postgres", "psql"],
    "mysql": ["mysql", "mariadb"],
    "mongodb": ["mongodb", "mongo"],
    "redis": ["redis", "valkey"],
    "docker": ["docker", "containerization", "containers"],
    "kubernetes": ["kubernetes", "k8s"],
    "aws": ["aws", "amazon web services", "ec2", "s3", "lambda", "ecs", "eks", "fargate"],
    "gcp": ["gcp", "google cloud", "google cloud platform", "bigquery"],
    "azure": ["azure", "microsoft azure", "azure devops"],
    "ci/cd": ["ci/cd", "ci-cd", "github actions", "gitlab ci", "jenkins", "argocd", "travis"],
    "graphql": ["graphql", "apollo", "relay"],
    "rest api": ["rest api", "restful", "rest apis", "openapi", "swagger"],
    "microservices": ["microservices", "distributed systems", "event-driven architecture"],
    "kafka": ["kafka", "apache kafka", "event streaming", "rabbitmq"],

    # ==========================
    # 2. AI, DATA SCIENCE & ML
    # ==========================
    "pytorch": ["pytorch", "torch"],
    "tensorflow": ["tensorflow", "tf", "keras"],
    "machine learning": ["machine learning", "ml", "statistical learning"],
    "deep learning": ["deep learning", "neural networks", "cnn", "rnn", "lstm"],
    "nlp": ["nlp", "natural language processing", "text mining", "tokenization"],
    "llm": ["llm", "large language models", "prompt engineering", "langchain", "rag", "llamaindex", "transformers", "huggingface"],
    "computer vision": ["computer vision", "opencv", "yolo", "image segmentation", "object detection"],
    "data science": ["data science", "predictive modeling", "eda", "data analytics"],
    "pandas": ["pandas", "numpy", "scipy", "matplotlib", "seaborn"],
    "scikit-learn": ["scikit-learn", "sklearn"],
    "vector database": ["vector database", "qdrant", "milvus", "pinecone", "chroma", "pgvector", "faiss"],
    "data engineering": ["data engineering", "etl", "spark", "apache spark", "airflow", "snowflake", "dbt", "databricks"],

    # ==========================
    # 3. HARDWARE & EMBEDDED
    # ==========================
    "embedded systems": ["embedded systems", "embedded c", "microcontrollers", "firmware"],
    "pcb design": ["pcb design", "altium", "altium designer", "kicad", "orcad", "eagle pcb", "gerber"],
    "verilog": ["verilog", "systemverilog", "vhdl", "fpga", "xilinx", "vivado"],
    "iot": ["iot", "internet of things", "esp32", "esp8266", "arduino", "raspberry pi"],
    "hardware testing": ["oscilloscope", "logic analyzer", "multimeter", "schematics", "soldering", "signal integrity"],
    "rtos": ["rtos", "freertos", "zephyr", "bare-metal"],
    "protocols": ["i2c", "spi", "uart", "can bus", "modbus", "ble", "bluetooth low energy", "zigbee"],
    "vlsi": ["vlsi", "asic", "semiconductor", "cmos", "cadence", "synopsys"],

    # ==========================
    # 4. BPO & CUSTOMER SERVICE
    # ==========================
    "customer support": ["customer support", "customer care", "customer service", "helpdesk", "client servicing"],
    "inbound/outbound": ["inbound calls", "outbound calling", "telecalling", "voice process", "non-voice process"],
    "crm": ["crm", "salesforce", "zendesk", "zoho crm", "freshdesk", "hubspot"],
    "chat support": ["chat support", "live chat", "email support", "ticketing system"],
    "kpo / operations": ["kpo", "bpo", "back office", "order processing", "data entry", "claims processing"],
    "communication": ["written communication", "verbal communication", "active listening", "phone etiquette", "accent neutralization"],
    "sla management": ["sla adherence", "sla", "first contact resolution", "fcr", "csat", "nps", "aht reduction"],

    # ==========================
    # 5. MANAGEMENT & LEADERSHIP
    # ==========================
    "project management": ["project management", "pmp", "agile", "scrum", "kanban", "sprint planning", "jira", "confluence"],
    "product management": ["product management", "prd", "user stories", "roadmap", "mvp", "product discovery"],
    "team leadership": ["team leadership", "people management", "hiring", "mentorship", "cross-functional leadership", "stakeholder management"],
    "operations management": ["operations management", "process optimization", "six sigma", "kaizen", "cost reduction", "supply chain"],
    "strategic planning": ["strategic planning", "okrs", "kpis", "budgeting", "p&l management", "resource allocation"],

    # ==========================
    # 6. FINANCE & ACCOUNTING
    # ==========================
    "financial analysis": ["financial analysis", "financial modeling", "dcf", "valuation", "variance analysis"],
    "accounting": ["accounting", "tally", "quickbooks", "gaap", "ifrs", "auditing", "general ledger", "balance sheet"],
    "taxation": ["taxation", "gst", "tds", "income tax", "corporate tax"],
    "risk management": ["risk management", "credit risk", "compliance", "regulatory reporting", "internal controls"],

    # ==========================
    # 7. SALES & MARKETING
    # ==========================
    "sales strategy": ["b2b sales", "b2c sales", "lead generation", "cold calling", "inside sales", "pipeline management"],
    "digital marketing": ["digital marketing", "seo", "sem", "google ads", "content marketing", "social media marketing"],
    "business development": ["business development", "b2b partnerships", "client acquisition", "account management"],
    "market research": ["market research", "competitive analysis", "go-to-market", "gtm"]
}

# Auto-merge 12,000+ keywords from taxonomy_10k.json
import json
import os

_BASE_DIR = os.path.dirname(__file__)
_10K_PATH = os.path.join(_BASE_DIR, "taxonomy_10k.json")
if os.path.exists(_10K_PATH):
    try:
        with open(_10K_PATH, "r", encoding="utf-8") as _f:
            _loaded_10k = json.load(_f)
            for _k, _syns in _loaded_10k.items():
                if _k in UNIVERSAL_TAXONOMY:
                    UNIVERSAL_TAXONOMY[_k] = sorted(list(set(UNIVERSAL_TAXONOMY[_k] + _syns)))
                else:
                    UNIVERSAL_TAXONOMY[_k] = sorted(_syns)
    except Exception as _e:
        print(f"Warning: Failed to load taxonomy_10k: {_e}")

# Transferable & Adjacent Skill Graph
# When a candidate has Skill A, they automatically receive calibrated partial credit for Skill B
ADJACENT_SKILLS_GRAPH: Dict[str, Dict[str, float]] = {
    # Tech transfer
    "react": {"next.js": 0.85, "vue": 0.70, "frontend architecture": 0.80, "typescript": 0.75},
    "vue": {"react": 0.75, "frontend architecture": 0.75},
    "python": {"fastapi": 0.85, "django": 0.80, "data processing": 0.80, "machine learning": 0.70},
    "fastapi": {"python": 0.95, "rest api": 0.90, "microservices": 0.80},
    "django": {"python": 0.95, "postgresql": 0.80, "rest api": 0.85},
    "docker": {"kubernetes": 0.80, "ci/cd": 0.75, "cloud architecture": 0.75},
    "kubernetes": {"docker": 0.90, "cloud architecture": 0.85, "microservices": 0.80},
    "aws": {"gcp": 0.85, "azure": 0.85, "cloud architecture": 0.90},
    "gcp": {"aws": 0.85, "azure": 0.85, "cloud architecture": 0.90},
    "azure": {"aws": 0.85, "gcp": 0.85, "cloud architecture": 0.90},
    "postgresql": {"sql": 0.95, "mysql": 0.85, "database design": 0.85},
    "mysql": {"sql": 0.95, "postgresql": 0.85, "database design": 0.85},

    # AI transfer
    "pytorch": {"tensorflow": 0.85, "deep learning": 0.95, "nlp": 0.85, "transformers": 0.90},
    "tensorflow": {"pytorch": 0.85, "deep learning": 0.95, "machine learning": 0.90},
    "machine learning": {"data science": 0.90, "scikit-learn": 0.90, "predictive modeling": 0.85},
    "nlp": {"llm": 0.90, "text mining": 0.85, "transformers": 0.90},
    "llm": {"nlp": 0.90, "rag": 0.90, "vector database": 0.85},

    # Hardware transfer
    "pcb design": {"hardware testing": 0.85, "schematics": 0.90, "gerber": 0.90},
    "embedded systems": {"c++": 0.80, "rtos": 0.85, "iot": 0.85, "protocols": 0.85},
    "verilog": {"fpga": 0.90, "vlsi": 0.85, "digital logic": 0.90},

    # BPO transfer
    "customer support": {"chat support": 0.90, "crm": 0.80, "sla management": 0.85, "communication": 0.95},
    "inbound/outbound": {"customer support": 0.85, "telecalling": 0.95, "communication": 0.90},
    "crm": {"zendesk": 0.90, "salesforce": 0.90, "ticketing system": 0.85},

    # Management transfer
    "project management": {"agile": 0.90, "scrum": 0.90, "jira": 0.85, "team leadership": 0.80},
    "product management": {"agile": 0.85, "user stories": 0.90, "market research": 0.80},
    "team leadership": {"people management": 0.95, "stakeholder management": 0.90, "mentorship": 0.90},

    # Finance transfer
    "financial analysis": {"financial modeling": 0.90, "accounting": 0.80, "valuation": 0.85},
    "accounting": {"taxation": 0.80, "tally": 0.85, "auditing": 0.85}
}

def resolve_adjacent_skills(matched_skills: List[str]) -> Dict[str, float]:
    """
    Computes transferable potential skills and confidence weights based on existing skills.
    Returns a dictionary of potential skill -> confidence weight.
    """
    inferred: Dict[str, float] = {}
    matched_set = set(s.lower() for s in matched_skills)

    for skill in matched_set:
        if skill in ADJACENT_SKILLS_GRAPH:
            for adj_skill, weight in ADJACENT_SKILLS_GRAPH[skill].items():
                if adj_skill not in matched_set:
                    inferred[adj_skill] = max(inferred.get(adj_skill, 0.0), round(weight, 2))

    return inferred
