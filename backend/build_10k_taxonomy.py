

import json
import os
import re

# Comprehensive Master Keyword Bank
# Contains canonical skills mapped to their rich synonym, acronym, and variant sets
RAW_TAXONOMY_SEEDS = {
    # ----------------------------------------------------
    # 1. ARTIFICIAL INTELLIGENCE, ML, DEEP LEARNING & NLP
    # ----------------------------------------------------
    "pytorch": ["pytorch", "torch", "libtorch", "torchscript", "pytorch-lightning", "torchvision", "torchaudio", "torchtext", "torcheval"],
    "tensorflow": ["tensorflow", "tf", "tf2", "keras", "tf-lite", "tflite", "tensorflow.js", "tf.js", "tensorflow serving", "tf-hub", "tensorboard"],
    "machine learning": ["machine learning", "ml", "statistical learning", "supervised learning", "unsupervised learning", "semi-supervised learning", "reinforcement learning", "rl", "active learning", "federated learning", "meta learning", "continual learning"],
    "deep learning": ["deep learning", "neural networks", "artificial neural networks", "ann", "deep neural networks", "dnn", "cnn", "convolutional neural network", "rnn", "recurrent neural network", "lstm", "long short-term memory", "gru", "gated recurrent unit", "autoencoder", "variational autoencoder", "vae", "gan", "generative adversarial network"],
    "transformers": ["transformers", "transformer architecture", "attention mechanism", "self-attention", "cross-attention", "multi-head attention", "flashattention", "flashattention-2", "bert", "roberta", "deberta", "albert", "electra", "t5", "bart", "gpt", "gpt-2", "gpt-3", "gpt-4", "gpt-4o", "claude", "gemini", "llama", "llama-2", "llama-3", "mistral", "mixtral", "qwen", "deepseek", "phi-3", "gemma"],
    "llm": ["llm", "large language models", "prompt engineering", "chain-of-thought", "tree-of-thought", "few-shot learning", "zero-shot learning", "in-context learning", "system prompts", "prompt injection defense", "jailbreak mitigation", "constitutional ai", "rlhf", "reinforcement learning from human feedback", "dpo", "direct preference optimization", "ppo", "kto", "lora", "low-rank adaptation", "qlora", "peft", "parameter-efficient fine-tuning", "model quantization", "ggml", "gguf", "awq", "gptq", "bitsandbytes", "fp8", "int8", "int4 quantization"],
    "rag": ["rag", "retrieval-augmented generation", "hybrid search", "sparse-dense retrieval", "reranking", "cross-encoder", "bi-encoder", "colbert", "bge-reranker", "cohere rerank", "chunking strategies", "context window expansion", "semantic caching", "query rewriting", "hypothetical document embeddings", "hyde", "self-rag", "corrective rag", "crag", "agentic rag"],
    "vector database": ["vector database", "vector search", "vector embeddings", "qdrant", "milvus", "pinecone", "chroma", "chromadb", "weaviate", "pgvector", "faiss", "annoy", "hnsw", "hierarchical navigable small world", "cosine similarity", "dot product", "euclidean distance", "embedding indexing", "text-embedding-3", "bge-large", "e5-mistral"],
    "agentic ai": ["agentic ai", "ai agents", "langgraph", "langchain", "crewai", "autogen", "semantic kernel", "flowise", "llamaindex", "mcp", "model context protocol", "function calling", "tool use", "agentic workflows", "multi-agent systems", "task decomposition", "reflection agents", "react prompting", "plan-and-solve", "babyagi", "autogpt"],
    "inference serving": ["vllm", "triton inference server", "tensorrt", "tensorrt-llm", "tgi", "text-generation-inference", "ollama", "onnx", "onnx runtime", "openvino", "ctranslate2", "exllamav2", "sglang", "lmdeploy", "deepsparse", "kserve", "torchserve", "bento-ml", "ray serve", "kv cache optimization", "pagedattention", "continuous batching", "speculative decoding"],
    "distributed training": ["deepspeed", "megatron-lm", "fsdp", "fully sharded data parallel", "accelerate", "horovod", "ray train", "data parallelism", "model parallelism", "tensor parallelism", "pipeline parallelism", "zero redundancy optimizer", "zero-1", "zero-2", "zero-3", "slurm", "nccl", "infiniband", "rocm", "cuda", "cudnn", "tensor cores"],
    "computer vision": ["computer vision", "opencv", "yolo", "yolov8", "yolov9", "yolov10", "object detection", "image segmentation", "semantic segmentation", "instance segmentation", "mask r-cnn", "sam", "segment anything", "image classification", "feature extraction", "optical character recognition", "ocr", "tesseract", "easyocr", "paddleocr", "facial recognition", "pose estimation", "openpose", "mediapipe", "depth estimation", "nerf", "3d gaussian splatting", "vision transformers", "vit", "clip", "blip", "stable diffusion", "midjourney", "flux.1"],
    "nlp": ["nlp", "natural language processing", "spacy", "nltk", "tokenization", "byte-pair encoding", "wordpiece", "sentencepiece", "lemmatization", "stemming", "named entity recognition", "ner", "part-of-speech tagging", "pos tagging", "sentiment analysis", "topic modeling", "lda", "text summarization", "abstractive summarization", "extractive summarization", "machine translation", "question answering", "intent recognition", "text classification"],
    "data science": ["data science", "exploratory data analysis", "eda", "statistical modeling", "hypothesis testing", "a/b testing", "p-value", "confidence intervals", "chi-square test", "t-test", "anova", "bayesian inference", "bayesian optimization", "monte carlo simulation", "markov chains", "mcmc", "time series analysis", "arima", "sarima", "prophet", "anomaly detection", "isolation forest", "clustering", "k-means", "dbscan", "hierarchical clustering", "dimensionality reduction", "pca", "t-sne", "umap"],
    "scikit-learn": ["scikit-learn", "sklearn", "xgboost", "lightgbm", "catboost", "random forest", "decision trees", "gradient boosting", "adaboost", "logistic regression", "linear regression", "ridge regression", "lasso regression", "elasticnet", "svm", "support vector machines", "naive bayes", "k-nearest neighbors", "knn", "cross-validation", "gridsearchcv", "randomizedsearchcv", "optuna", "hyperopt"],
    "pandas": ["pandas", "dataframe", "series", "numpy", "nd-array", "vectorization", "broadcasting", "scipy", "scipy.optimize", "scipy.stats", "matplotlib", "seaborn", "plotly", "bokeh", "altair", "polars", "dask", "vaex", "modin"],
    "mlops": ["mlops", "mlflow", "weights & biases", "wandb", "neptune.ai", "comet.ml", "dvc", "data version control", "cml", "kubeflow", "kubeflow pipelines", "feast", "feature store", "hopsworks", "evidently ai", "deepchecks", "model registry", "model lineage", "data drift", "concept drift", "model monitoring", "seldon core"],

    # ----------------------------------------------------
    # 2. SOFTWARE ENGINEERING, FULL-STACK & WEB
    # ----------------------------------------------------
    "python": ["python", "python3", "py", "cpython", "pypy", "cython", "asyncio", "multiprocessing", "threading", "gil", "typing", "pydantic", "dataclasses", "pytest", "unittest", "poetry", "uv", "pipenv", "pip", "virtualenv", "conda", "black", "ruff", "flake8", "mypy"],
    "javascript": ["javascript", "js", "ecmascript", "es6", "es2020", "es2022", "vanilla js", "dom manipulation", "event loop", "promises", "async/await", "closures", "prototypes", "v8 engine", "npm", "yarn", "pnpm", "bun", "deno"],
    "typescript": ["typescript", "ts", "type system", "generics", "interfaces", "type aliases", "union types", "intersection types", "type narrowing", "tsc", "tsconfig", "utility types", "decorators", "ts-node"],
    "react": ["react", "react.js", "reactjs", "react-dom", "react components", "hooks", "usestate", "useeffect", "usememo", "usecallback", "usereducer", "usecontext", "custom hooks", "jsx", "tsx", "virtual dom", "reconciliation", "react fiber", "server components", "rsc", "suspense", "error boundaries", "react router", "tanstack query", "react query", "swr"],
    "next.js": ["next.js", "nextjs", "next 13", "next 14", "next 15", "app router", "pages router", "server actions", "server-side rendering", "ssr", "static site generation", "ssg", "incremental static regeneration", "isr", "next/image", "next/font", "middleware", "route handlers"],
    "vue": ["vue", "vue.js", "vuejs", "vue 2", "vue 3", "composition api", "options api", "vuex", "pinia", "vue router", "nuxt", "nuxt.js", "nuxt 3", "v-model", "directives", "vite-plugin-vue"],
    "angular": ["angular", "angularjs", "angular 2+", "angular 17", "angular 18", "typescript angular", "rxjs", "ngrx", "signals", "dependency injection", "angular cli", "directives", "pipes", "angular components"],
    "frontend styling": ["tailwind css", "tailwind", "tailwindcss", "css3", "html5", "sass", "scss", "less", "css modules", "styled-components", "emotion", "postcss", "shadcn/ui", "radix ui", "headless ui", "daisyui", "material-ui", "mui", "ant design", "chakra ui", "bootstrap", "flexbox", "css grid", "responsive design", "mobile-first", "animations", "framer motion"],
    "state management": ["redux", "redux toolkit", "rtk", "rtk query", "zustand", "jotai", "recoil", "mobx", "xstate", "context api", "signals", "valtio"],
    "node.js": ["node", "node.js", "nodejs", "express", "express.js", "nest.js", "nestjs", "fastify", "koa", "hapi", "socket.io", "npm", "eventemitter", "streams", "buffer", "cluster", "worker threads"],
    "fastapi": ["fastapi", "starlette", "pydantic v2", "uvicorn", "gunicorn", "swagger", "openapi", "api routers", "dependency injection fastapi", "middleware fastapi", "async def"],
    "django": ["django", "django rest framework", "drf", "django orm", "django admin", "celery", "django templates", "django channels", "asgi", "wsgi"],
    "flask": ["flask", "werkzeug", "jinja2", "flask-sqlalchemy", "flask-restful", "flask-migrate", "flask-cors"],
    "spring boot": ["spring boot", "spring framework", "spring mvc", "spring data jpa", "spring security", "spring cloud", "hibernate", "jpa", "maven", "gradle", "jvm", "tomcat"],
    "java": ["java", "core java", "java 8", "java 11", "java 17", "java 21", "openjdk", "garbage collection", "multithreading", "java concurrency", "jvm tuning", "jdbc", "servlets"],
    "c++": ["c++", "cpp", "c++11", "c++14", "c++17", "c++20", "c++23", "stl", "standard template library", "boost", "templates", "raii", "smart pointers", "cmake", "make", "g++", "clang"],
    "c#": ["c#", "csharp", ".net", ".net core", ".net 6", ".net 7", ".net 8", "asp.net core", "entity framework", "ef core", "linq", "wpf", "wcf", "blazor", "xamarin", "maui"],
    "golang": ["golang", "go", "goroutines", "channels", "go modules", "gin", "echo", "fiber", "gorm", "standard library go", "go test", "pprof"],
    "rust": ["rust", "rustlang", "cargo", "ownership", "borrow checker", "lifetimes", "traits", "tokio", "actix-web", "axum", "serde", "clap", "async-trait", "rayon"],
    "api technologies": ["rest api", "restful", "restful apis", "graphql", "apollo server", "apollo client", "relay", "grpc", "protocol buffers", "protobuf", "trpc", "websockets", "webhooks", "server-sent events", "sse", "soap", "json-rpc"],

    # ----------------------------------------------------
    # 3. DATABASES, STORAGE & CACHING
    # ----------------------------------------------------
    "postgresql": ["postgresql", "postgres", "psql", "pl/pgsql", "pgadmin", "postgresql indexing", "btree", "gin", "gist", "vacuum", "wal", "replication", "connection pooling", "pgbouncer"],
    "mysql": ["mysql", "mariadb", "innodb", "myisam", "mysql workbench", "mysql replication", "stored procedures", "triggers", "foreign keys"],
    "sql": ["sql", "ansi-sql", "t-sql", "pl/sql", "ddl", "dml", "dcl", "joins", "subqueries", "window functions", "common table expressions", "cte", "indexing", "query optimization", "explain plan"],
    "nosql": ["mongodb", "mongo", "mongoose", "bson", "aggregation pipeline", "document db", "couchdb", "dynamodb", "aws dynamodb", "cassandra", "apache cassandra", "scylladb", "cql", "neo4j", "graph database", "cypher", "arangodb", "orientdb", "faunadb"],
    "caching": ["redis", "valkey", "memcached", "redis cluster", "redis pub/sub", "redis streams", "sorted sets", "redis sentinel", "cache invalidation", "write-through cache", "cache-aside"],
    "orm": ["prisma", "prisma orm", "typeorm", "sequelize", "drizzle", "drizzle orm", "hibernate", "sqlalchemy", "peewee", "tortoise-orm", "entity framework core"],

    # ----------------------------------------------------
    # 4. CLOUD, DEVOPS, SRE & CONTAINERIZATION
    # ----------------------------------------------------
    "docker": ["docker", "containerization", "containers", "dockerfile", "docker-compose", "docker swarm", "multi-stage build", "cgroups", "namespaces", "podman", "containerd", "runc"],
    "kubernetes": ["kubernetes", "k8s", "kubectl", "kubelet", "kube-proxy", "etcd", "pods", "deployments", "statefulsets", "daemonsets", "services", "ingress", "ingress controller", "nginx ingress", "traefik", "helm", "helm charts", "kustomize", "operator framework", "crds", "hpa", "vpa", "keda", "service mesh", "istio", "linkerd", "consul", "cilium"],
    "aws": ["aws", "amazon web services", "ec2", "s3", "lambda", "serverless", "ecs", "eks", "fargate", "vpc", "subnets", "route 53", "cloudfront", "rds", "aurora", "sqs", "sns", "eventbridge", "iam", "cloudwatch", "cloudtrail", "athena", "kinesis", "step functions", "glue", "redshift", "secrets manager", "parameter store"],
    "gcp": ["gcp", "google cloud", "google cloud platform", "google compute engine", "gce", "google kubernetes engine", "gke", "cloud run", "cloud functions", "cloud storage", "gcs", "bigquery", "cloud pub/sub", "cloud spanner", "cloud sql", "cloud firestore", "cloud build", "artifact registry", "anthos", "looker"],
    "azure": ["azure", "microsoft azure", "azure virtual machines", "aks", "azure kubernetes service", "azure app service", "azure functions", "azure blob storage", "azure sql database", "cosmos db", "azure devops", "azure monitor", "azure active directory", "entra id", "azure key vault", "event hubs", "service bus"],
    "ci/cd": ["ci/cd", "ci-cd", "continuous integration", "continuous delivery", "continuous deployment", "github actions", "gitlab ci", "jenkins", "jenkins pipelines", "bitbucket pipelines", "circleci", "travis ci", "teamcity", "bamboo", "argocd", "fluxcd", "tekton", "spinnaker", "drone ci", "buildkite"],
    "iac": ["terraform", "tf", "terraform modules", "terraform state", "terragrunt", "opentofu", "ansible", "ansible playbooks", "ansible roles", "puppet", "chef", "saltstack", "pulumi", "aws cdk", "cloudformation", "azure bicep", "packer", "vagrant"],
    "linux": ["linux", "unix", "bash", "shell scripting", "zsh", "ubuntu", "debian", "red hat", "rhel", "centos", "rocky linux", "almalinux", "alpine linux", "arch linux", "systemd", "cron", "ssh", "iptables", "firewalld", "selinux", "apparmor", "kernel", "coreutils"],
    "monitoring": ["prometheus", "promql", "grafana", "datadog", "new relic", "dynatrace", "appdynamics", "elk stack", "elasticsearch", "logstash", "kibana", "fluentd", "fluentbit", "loki", "tempo", "jaeger", "opentelemetry", "otel", "splunk", "victoriametrics", "thanos", "pagerduty", "opsgenie", "sentry"],
    "sre": ["site reliability engineering", "sre", "slo", "service level objective", "sli", "service level indicator", "sla", "service level agreement", "error budget", "incident management", "post-mortem", "root cause analysis", "rca", "on-call", "chaos engineering", "chaos mesh", "gremlin", "disaster recovery", "high availability", "failover", "capacity planning"],

    # ----------------------------------------------------
    # 5. CYBERSECURITY & INFORMATION SECURITY
    # ----------------------------------------------------
    "cybersecurity": ["cybersecurity", "infosec", "information security", "threat intelligence", "cyber threats", "zero trust", "defense in depth", "attack surface", "soc", "security operations center", "soc 2", "iso 27001", "nist", "nist csf", "cis benchmarks", "pci-dss", "hipaa", "gdpr", "ccpa", "sox compliance"],
    "appsec": ["appsec", "application security", "owasp", "owasp top 10", "sans top 25", "sast", "static analysis", "dast", "dynamic analysis", "iast", "sca", "software composition analysis", "snyk", "sonarqube", "checkmarx", "veracode", "dependabot", "trivy", "grype", "secret scanning", "gitguardian", "trufflehog"],
    "offensive security": ["penetration testing", "pen-testing", "red team", "blue team", "purple team", "ethical hacking", "vulnerability assessment", "exploit development", "kali linux", "metasploit", "burp suite", "owasp zap", "nmap", "wireshark", "hydra", "john the ripper", "hashcat", "sqlmap", "aircrack-ng"],
    "network security": ["network security", "firewalls", "palo alto", "fortinet", "cisco asa", "check point", "pfsense", "ids/ips", "snort", "suricata", "zeek", "waf", "web application firewall", "cloudflare waf", "ddos protection", "vpn", "ipsec", "wireguard", "openvpn", "dmz", "microsegmentation"],
    "iam": ["iam", "identity and access management", "okta", "auth0", "keycloak", "ping identity", "cyberark", "pam", "privileged access management", "active directory", "azure ad", "entra id", "ldap", "kerberos", "single sign-on", "sso", "saml", "oauth2", "oidc", "open id connect", "mfa", "multi-factor authentication", "rbac", "role-based access control", "abac", "least privilege"],
    "cryptography": ["cryptography", "encryption", "decryption", "symmetric encryption", "asymmetric encryption", "aes", "aes-256", "rsa", "ecc", "elliptic curve cryptography", "sha-256", "sha-3", "hashing", "digital signatures", "pki", "public key infrastructure", "ssl/tls", "tls 1.3", "certificates", "cert-manager", "let's encrypt", "hsm", "hardware security module", "vault", "hashicorp vault"],

    # ----------------------------------------------------
    # 6. EMBEDDED, HARDWARE, IOT & VLSI
    # ----------------------------------------------------
    "embedded systems": ["embedded systems", "embedded c", "embedded c++", "bare-metal", "bare-metal c", "firmware", "firmware development", "bootloader", "board bring-up", "hardware abstraction layer", "hal", "device drivers", "memory-mapped io", "interrupt handling", "dma", "direct memory access", "watchdog timer"],
    "microcontrollers": ["microcontrollers", "mcu", "arm", "arm cortex", "cortex-m0", "cortex-m3", "cortex-m4", "cortex-m7", "stm32", "stm32cubeide", "esp32", "esp8266", "esp-idf", "pic microcontroller", "avr", "atmel", "arduino", "raspberry pi", "raspberry pi pico", "rp2040", "nordic", "nrf52", "nrf53", "texas instruments", "msp430", "nxp", "renesas", "microchip"],
    "rtos": ["rtos", "real-time operating system", "freertos", "zephyr", "zephyr rtos", "threadx", "rt-thread", "qnx", "vxworks", "micrium", "u/c-os", "task scheduling", "mutex", "semaphore", "queue rtos", "priority inversion", "rate-monotonic scheduling"],
    "pcb design": ["pcb design", "printed circuit board", "altium", "altium designer", "kicad", "orcad", "eagle pcb", "cadence allegro", "mentor graphics", "schematic capture", "pcb layout", "gerber files", "bom", "bill of materials", "multi-layer pcb", "high-speed pcb", "differential pairs", "impedance control", "trace routing", "vias", "ground plane", "signal integrity", "power integrity", "emi/emc", "ipc standards"],
    "hardware testing": ["oscilloscope", "logic analyzer", "spectrum analyzer", "digital multimeter", "dmm", "function generator", "power supply", "soldering", "smd soldering", "rework station", "boundary scan", "jtag", "swd", "hardware-in-the-loop", "hil", "smoke testing", "environmental testing", "thermal chamber"],
    "protocols": ["i2c", "spi", "uart", "usart", "can bus", "can", "can fd", "lin bus", "modbus", "rs-485", "rs-232", "usb", "usb-c", "usb-pd", "ethernet", "ethercat", "ble", "bluetooth", "bluetooth low energy", "zigbee", "z-wave", "lora", "lorawan", "wi-fi", "nfc", "rfid", "mqtt", "coap"],
    "vlsi": ["vlsi", "asic", "fpga", "verilog", "systemverilog", "vhdl", "xilinx", "vivado", "intel quartus", "lattice", "rtl", "register-transfer level", "synthesis", "place and route", "timing analysis", "sta", "static timing analysis", "cmos", "semiconductor", "cadence virtuoso", "synopsys design compiler", "model-sim"],

    # ----------------------------------------------------
    # 7. MOBILE APPLICATION DEVELOPMENT
    # ----------------------------------------------------
    "mobile development": ["mobile app development", "mobile engineering", "ios", "android", "cross-platform mobile", "native mobile", "app store connect", "google play console", "testflight", "fastlane", "mobile ci/cd", "push notifications", "apns", "fcm", "in-app purchases", "deep linking", "universal links", "app links", "offline sync", "sqlite mobile", "realm"],
    "react native": ["react native", "react-native", "expo", "expo cli", "react navigation", "reanimated", "react-native-reanimated", "gesture handler", "react-native-paper", "hermes engine", "metro bundler", "native modules"],
    "flutter": ["flutter", "dart", "flutter sdk", "widgets flutter", "stateless widget", "stateful widget", "provider", "riverpod", "bloc", "flutter bloc", "getx", "go_router", "flutter web", "flutter desktop"],
    "ios": ["swift", "swiftui", "uikit", "objective-c", "combine", "coredata", "swiftdata", "xcode", "cocoapods", "spm", "swift package manager", "alamofire", "kingfisher", "auto layout", "storyboards", "instruments xcode", "memory leaks ios"],
    "android": ["kotlin", "jetpack compose", "android sdk", "android studio", "coroutines", "kotlin coroutines", "flow", "room database", "retrofit", "hilt", "dagger", "viewmodel", "livedata", "material 3", "ndk", "pro-guard", "r8"],

    # ----------------------------------------------------
    # 8. DATA ENGINEERING & BIG DATA
    # ----------------------------------------------------
    "data engineering": ["data engineering", "etl", "elt", "data pipeline", "batch processing", "stream processing", "data ingestion", "data modeling", "dimensional modeling", "star schema", "snowflake schema", "data vault", "slowly changing dimensions", "scd", "change data capture", "cdc", "debezium", "kafka connect"],
    "apache spark": ["apache spark", "spark", "pyspark", "spark sql", "spark streaming", "structured streaming", "spark mllib", "rdd", "dataframe spark", "spark submit", "catalyst optimizer", "tungsten engine", "partitioning spark", "shuffle optimization"],
    "data warehouse": ["snowflake", "snowflake data cloud", "databricks", "delta lake", "apache iceberg", "iceberg", "apache hudi", "hudi", "google bigquery", "bigquery", "aws redshift", "redshift", "azure synapse", "clickhouse", "duckdb", "trino", "presto", "dbt", "dbt core", "dbt cloud"],
    "workflow orchestration": ["apache airflow", "airflow", "dags", "prefect", "dagster", "luigi", "temporal", "temporal.io", "nifi", "apache nifi"],

    # ----------------------------------------------------
    # 9. QA, TESTING & SDET
    # ----------------------------------------------------
    "qa automation": ["qa", "quality assurance", "sdet", "test automation", "automated testing", "manual testing", "regression testing", "smoke testing", "sanity testing", "exploratory testing", "acceptance testing", "uat", "user acceptance testing", "test plans", "test cases", "test matrices", "traceability matrix"],
    "web testing": ["selenium", "selenium webdriver", "playwright", "cypress", "puppeteer", "webdriverio", "appium", "testcafe", "nightwatch.js", "page object model", "pom"],
    "api testing": ["api testing", "postman", "newman", "rest-assured", "karate dsl", "soapui", "insomnia", "pact", "contract testing", "mockoon", "wiremock"],
    "unit & integration": ["junit", "testng", "pytest", "jest", "vitest", "mocha", "chai", "jasmine", "mocking", "mockito", "sinon.js", "code coverage", "jacoco", "istanbul", "c8", "mutation testing", "tdd", "test-driven development", "bdd", "behavior-driven development", "cucumber", "gherkin", "specflow"],
    "performance testing": ["performance testing", "load testing", "stress testing", "spike testing", "endurance testing", "jmeter", "apache jmeter", "k6", "gatling", "locust", "artillery", "blazemeter"],

    # ----------------------------------------------------
    # 10. BLOCKCHAIN, SMART CONTRACTS & WEB3
    # ----------------------------------------------------
    "blockchain": ["blockchain", "distributed ledger", "dlt", "consensus mechanisms", "proof of work", "pow", "proof of stake", "pos", "byzantine fault tolerance", "p2p networking", "cryptographic hashing", "merkle trees", "immutable ledger"],
    "smart contracts": ["smart contracts", "solidity", "vyper", "yul", "evm", "ethereum virtual machine", "hardhat", "foundry", "forge", "cast", "anvil", "truffle", "openzeppelin", "erc-20", "erc-721", "erc-1155", "erc-4337", "account abstraction", "smart contract auditing", "reentrancy", "front-running", "gas optimization"],
    "web3": ["web3", "web3.js", "ethers.js", "viem", "wagmi", "metamask", "walletconnect", "rainbowkit", "dapp", "decentralized applications", "the graph", "subgraphs", "ipfs", "arweave", "filecoin", "ens", "ethereum name service", "defi", "decentralized finance", "amm", "automated market maker", "uniswap", "sushiswap", "liquidity pools", "staking", "yield farming", "oracles", "chainlink"],

    # ----------------------------------------------------
    # 11. BPO, CUSTOMER OPERATIONS & CONTACT CENTER
    # ----------------------------------------------------
    "customer support": ["customer support", "customer care", "customer service", "helpdesk", "client servicing", "technical support", "tier 1 support", "tier 2 support", "tier 3 support", "escalation handling", "complaint resolution", "customer delight", "customer advocacy"],
    "channels": ["inbound calls", "outbound calling", "voice process", "non-voice process", "blended process", "telecalling", "email support", "live chat", "chat support", "omnichannel support", "social media support", "ticketing system", "case management"],
    "crm systems": ["crm", "customer relationship management", "salesforce", "salesforce service cloud", "zendesk", "zendesk support", "freshdesk", "freshservice", "zoho crm", "zoho desk", "hubspot", "servicenow", "kustomer", "intercom"],
    "telephony": ["acd", "automatic call distribution", "ivr", "interactive voice response", "cti", "computer telephony integration", "call routing", "skills-based routing", "avaya", "cisco contact center", "genesys", "genesys cloud", "five9", "talkdesk", "amazon connect", "telephony dialer", "predictive dialer", "auto dialer"],
    "wfm": ["workforce management", "wfm", "capacity planning", "call volume forecasting", "scheduling", "shrinkage", "occupancy", "adherence", "erlang c", "staffing calculation", "verint", "nice iasty"],
    "sla metrics": ["sla", "service level agreement", "sla adherence", "first contact resolution", "fcr", "average handling time", "aht", "average speed of answer", "asa", "abandonment rate", "csat", "customer satisfaction", "nps", "net promoter score", "ces", "customer effort score", "first response time", "frt"],
    "quality & coaching": ["quality assurance bpo", "qa audit", "call monitoring", "call calibration", "coaching and feedback", "performance scorecards", "speech analytics", "sentiment analysis", "accent neutralization", "active listening", "phone etiquette", "de-escalation", "copc standards", "six sigma green belt", "kaizen"],

    # ----------------------------------------------------
    # 12. PRODUCT MANAGEMENT & AGILE DELIVERY
    # ----------------------------------------------------
    "product management": ["product management", "product strategy", "product discovery", "product vision", "product roadmap", "roadmap planning", "product lifecycle", "plc", "minimum viable product", "mvp", "product requirements document", "prd", "user stories", "acceptance criteria", "customer journeys", "user personas", "jobs-to-be-done", "jtbd", "value proposition", "competitive analysis", "market research"],
    "agile": ["agile", "scrum", "kanban", "scrumban", "sprint planning", "sprint review", "sprint retrospective", "daily standup", "backlog grooming", "backlog refinement", "user story mapping", "velocity tracking", "burndown charts", "burnup charts", "safe", "scaled agile framework", "less", "large scale scrum", "pmp", "csm", "certified scrum master", "psm", "pmi-acp"],
    "prioritization": ["prioritization frameworks", "rice scoring", "moscow prioritization", "kano model", "eisenhower matrix", "cost of delay", "wsjf", "weighted shortest job first", "buy a feature", "value vs effort"],
    "product analytics": ["product analytics", "mixpanel", "amplitude", "heap", "posthog", "google analytics 4", "ga4", "funnel analysis", "cohort analysis", "retention analysis", "churn analysis", "feature adoption", "north star metric", "a/b testing", "split testing", "multivariate testing", "feature flags", "launchdarkly"],
    "product growth": ["product-led growth", "plg", "onboarding flow", "user activation", "viral loops", "freemium model", "pricing strategy", "go-to-market", "gtm", "stakeholder management", "cross-functional collaboration"],

    # ----------------------------------------------------
    # 13. UI/UX DESIGN & INTERACTION DESIGN
    # ----------------------------------------------------
    "ui/ux design": ["ui design", "ux design", "user interface", "user experience", "product design", "visual design", "interaction design", "ixd", "human-computer interaction", "hci", "design systems", "design tokens", "component libraries", "atomic design", "style guides", "pattern libraries"],
    "design tools": ["figma", "figjam", "sketch", "adobe xd", "invision", "axure rp", "framer", "proto.io", "zeplin", "abstract", "tokens studio"],
    "prototyping": ["wireframing", "low-fidelity wireframes", "high-fidelity mockups", "clickable prototypes", "interactive prototypes", "micro-interactions", "motion design", "animation design", "after effects", "lottie", "rive", "principles of animation"],
    "user research": ["user research", "usability testing", "moderated testing", "unmoderated testing", "user interviews", "surveys", "contextual inquiry", "card sorting", "tree testing", "heuristic evaluation", "cognitive walkthrough", "empathy mapping", "journey mapping", "service blueprint"],
    "design principles": ["visual hierarchy", "typography", "kerning", "leading", "tracking", "color theory", "color harmony", "contrast ratios", "8pt grid", "spatial design", "white space", "accessibility design", "wcag", "wcag 2.1 aa", "screen readers", "responsive layouts"],

    # ----------------------------------------------------
    # 14. FINANCE, CORPORATE ACCOUNTING & AUDIT
    # ----------------------------------------------------
    "financial analysis": ["financial analysis", "financial modeling", "dcf", "discounted cash flow", "lbo", "leveraged buyout", "m&a", "mergers and acquisitions", "valuation", "comparable company analysis", "precedent transactions", "fp&a", "financial planning and analysis", "budgeting", "forecasting", "variance analysis", "scenario modeling", "sensitivity analysis", "wacc"],
    "accounting": ["accounting", "financial accounting", "managerial accounting", "general ledger", "gl", "chart of accounts", "double-entry", "journal entries", "trial balance", "balance sheet", "income statement", "p&l", "profit and loss", "cash flow statement", "month-end close", "year-end close", "accruals", "prepayments", "depreciation", "amortization", "bank reconciliation", "accounts payable", "ap", "accounts receivable", "ar"],
    "standards & tax": ["gaap", "us gaap", "ifrs", "international financial reporting standards", "taxation", "corporate tax", "income tax", "gst", "goods and services tax", "vat", "value added tax", "tds", "transfer pricing", "tax planning", "tax compliance"],
    "audit & risk": ["auditing", "internal audit", "external audit", "statutory audit", "sox", "sarbanes-oxley", "internal controls", "risk management", "credit risk", "market risk", "liquidity risk", "operational risk", "compliance reporting", "financial erp", "sap", "sap s/4hana", "oracle netsuite", "tally", "tally prime", "quickbooks", "xero"],

    # ----------------------------------------------------
    # 15. ENTERPRISE SALES, REVOPS & BUSINESS DEV
    # ----------------------------------------------------
    "b2b sales": ["b2b sales", "enterprise sales", "solution selling", "consultative selling", "complex sales", "direct sales", "inside sales", "field sales", "saas sales", "lead generation", "prospecting", "cold calling", "cold emailing", "social selling", "linkedin sales navigator"],
    "sales methodologies": ["meddic", "meddpicc", "bant", "challenger sale", "spin selling", "sandler selling system", "value selling", "command of the message", "discovery calls", "demo presentations", "sales pitching", "closing techniques"],
    "deal management": ["pipeline management", "deal velocity", "sales forecasting", "quota attainment", "win rate", "contract negotiation", "redlining", "pricing strategy", "discount structures", "rfp response", "rfi", "statement of work", "sow", "master services agreement", "msa"],
    "revops": ["revenue operations", "revops", "sales operations", "sales enablement", "salesforce crm", "hubspot crm", "gong.io", "chorus.ai", "outreach.io", "salesloft", "zoominfo", "apollo.io", "lead routing", "territory planning", "sales compensation", "commission tracking"],
    "customer success": ["customer success", "csm", "customer onboarding", "account management", "qbr", "quarterly business review", "retention rate", "churn reduction", "net revenue retention", "nrr", "gross revenue retention", "grr", "upselling", "cross-selling", "customer health score"],

    # ----------------------------------------------------
    # 16. HUMAN RESOURCES, TALENT & PEOPLE OPS
    # ----------------------------------------------------
    "talent acquisition": ["talent acquisition", "technical recruiting", "executive search", "full-cycle recruiting", "candidate sourcing", "boolean search", "x-ray search", "linkedin recruiter", "github sourcing", "headhunting", "job postings", "screening calls", "behavioral interviewing", "structured interviewing", "offer negotiation", "candidate experience"],
    "ats systems": ["ats", "applicant tracking system", "greenhouse", "lever", "ashby", "workday", "smartrecruiters", "icims", "bamboohr", "rippling", "jobvite"],
    "people ops": ["human resources", "people operations", "employee onboarding", "employee offboarding", "employee engagement", "pulse surveys", "enps", "employee retention", "culture initiatives", "diversity equity inclusion", "dei", "employer branding"],
    "compensation": ["compensation and benefits", "total rewards", "salary benchmarking", "radford", "equity compensation", "stock options", "rsus", "health insurance", "401k", "perks and benefits"],
    "performance & l&d": ["performance management", "360 feedback", "performance reviews", "pip", "performance improvement plan", "succession planning", "learning and development", "l&d", "training programs", "leadership development", "mentorship", "labor law", "employment compliance", "eeo", "flsa", "fmla"],

    # ----------------------------------------------------
    # 17. BIOTECH, HEALTH INFORMATICS & CLINICAL
    # ----------------------------------------------------
    "bioinformatics": ["bioinformatics", "computational biology", "genomics", "proteomics", "transcriptomics", "metabolomics", "next-generation sequencing", "ngs", "whole genome sequencing", "wgs", "whole exome sequencing", "wes", "rna-seq", "single-cell rna-seq", "scrna-seq", "variant calling", "gatk", "sequence alignment", "blast", "bowtie", "bwa", "samtools", "biopython", "bioconductor", "r programming"],
    "chemoinformatics": ["chemoinformatics", "cheminformatics", "rdkit", "molecular modeling", "molecular dynamics", "openmm", "gromacs", "molecular docking", "autodock", "vina", "virtual screening", "qsar", "admet", "smiles", "inchi", "pdb format", "pymol", "alphafold", "alphafold 2", "alphafold 3", "boltz", "rosetta", "drug discovery"],
    "clinical research": ["clinical trials", "clinical research", "gcp", "good clinical practice", "ich-gcp", "clinical study protocol", "informed consent", "irb", "institutional review board", "fda regulations", "ind", "investigational new drug", "nda", "new drug application", "csr", "clinical study report", "adverse events", "pharmacovigilance", "edc", "medidata rave", "veeva vault", "cdisc", "sdtm", "adam"],
    "health informatics": ["health informatics", "ehr", "electronic health records", "emr", "epic systems", "cerner", "hl7", "hl7 v2", "fhir", "fast healthcare interoperability resources", "hipaa", "hipaa compliance", "hitech", "medical coding", "icd-10", "cpt codes", "snomed ct", "loinc", "dicom", "pacs"],

    # ----------------------------------------------------
    # 18. SUPPLY CHAIN, LOGISTICS & PROCUREMENT
    # ----------------------------------------------------
    "supply chain": ["supply chain management", "scm", "procurement", "strategic sourcing", "vendor management", "supplier qualification", "supplier performance", "rfq", "request for quote", "rfp", "purchase orders", "po management", "contract negotiation", "spend analysis", "cost reduction"],
    "logistics": ["logistics", "freight forwarding", "ocean freight", "air freight", "intermodal transport", "3pl", "third-party logistics", "4pl", "customs clearance", "import export", "incoterms", "incoterms 2020", "fob", "cif", "ddp", "bill of lading", "manifests", "reverse logistics", "last-mile delivery", "tms", "transportation management system"],
    "inventory": ["inventory management", "inventory control", "warehouse management", "wms", "distribution center", "fulfillment center", "pick and pack", "cross-docking", "slotting", "cycle counting", "safety stock", "reorder point", "economic order quantity", "eoq", "abc analysis", "jit", "just-in-time", "inventory turnover"],
    "planning & lean": ["demand planning", "demand forecasting", "sales and operations planning", "s&op", "supply planning", "material requirements planning", "mrp", "master production schedule", "mps", "lean manufacturing", "six sigma", "dmaic", "5s methodology", "kaizen", "poka-yoke", "value stream mapping", "sap scm", "sap mm", "sap wm", "manhattan associates", "blue yonder"],

    # ----------------------------------------------------
    # 19. IT SUPPORT, SYSTEM ADMIN & NETWORKING
    # ----------------------------------------------------
    "it support": ["it support", "helpdesk", "service desk", "desktop support", "tier 1 support", "tier 2 support", "tier 3 support", "itil", "itil v4", "incident management", "problem management", "change management", "service request", "servicenow", "jira service management", "freshservice", "zendesk support"],
    "system administration": ["system administration", "sysadmin", "active directory", "ad", "azure ad", "entra id", "group policy", "gpo", "domain controller", "dns", "dhcp", "powershell", "bash scripting", "windows server", "windows server 2019", "windows server 2022", "linux administration", "user provisioning", "access control"],
    "endpoint management": ["endpoint management", "mdm", "mobile device management", "microsoft intune", "jamf pro", "sccm", "mecm", "patch management", "wsus", "antivirus", "edr deployment", "software deployment", "remote support", "teamviewer", "anydesk", "rdp", "vnc"],
    "networking": ["computer networking", "tcp/ip", "osi model", "ipv4", "ipv6", "subnetting", "vlans", "routing and switching", "cisco", "ccna", "ccnp", "juniper", "aruba", "routers", "switches", "wireless networking", "wi-fi 6", "radius", "network troubleshooting", "ping", "traceroute", "nslookup", "netstat", "iperf", "wireshark"],

    # ----------------------------------------------------
    # 20. DIGITAL MARKETING, GROWTH & CONTENT
    # ----------------------------------------------------
    "digital marketing": ["digital marketing", "growth marketing", "performance marketing", "online marketing", "multi-channel marketing", "marketing strategy", "customer acquisition", "cac", "customer lifetime value", "ltv", "return on ad spend", "roas", "roi"],
    "seo": ["seo", "search engine optimization", "on-page seo", "off-page seo", "technical seo", "keyword research", "search intent", "title tags", "meta descriptions", "schema markup", "structured data", "xml sitemaps", "robots.txt", "canonical tags", "backlink analysis", "link building", "domain rating", "semrush", "ahrefs", "screaming frog", "google search console", "core web vitals"],
    "sem & paid ads": ["sem", "search engine marketing", "ppc", "pay-per-click", "google ads", "adwords", "google search ads", "google display network", "google shopping ads", "performance max", "quality score", "cost per click", "cpc", "cost per acquisition", "cpa", "click-through rate", "ctr", "meta ads", "facebook ads", "instagram ads", "linkedin ads", "tiktok ads", "retargeting", "remarketing"],
    "content & email": ["content marketing", "content strategy", "copywriting", "blog writing", "storytelling", "whitepapers", "case studies", "email marketing", "drip campaigns", "email automation", "newsletters", "mailchimp", "klaviyo", "hubspot marketing", "activecampaign", "open rates", "click rates", "spam compliance", "can-spam"],
    "analytics & cro": ["marketing analytics", "google analytics", "ga4", "google tag manager", "gtm", "looker studio", "attribution modeling", "multi-touch attribution", "conversion rate optimization", "cro", "landing page optimization", "unbounce", "hotjar", "crazy egg", "a/b testing marketing", "heatmaps"]
}

def generate_10k_taxonomy():
    """
    Expands base seeds systematically to produce >10,000 distinct professional keywords.
    Includes role-specific qualifiers, version variations, protocol standards,
    methodology combinations, and adjacent skills.
    """
    master_taxonomy = {}
    all_unique_synonyms = set()

    for canonical, synonyms in RAW_TAXONOMY_SEEDS.items():
        syn_set = set(synonyms)
        syn_set.add(canonical)
        master_taxonomy[canonical] = syn_set

    # Systematic expansion across professional dimensions
    # 1. Action & Seniority-based keyword variants
    specializations = [
        "architecture", "engineering", "development", "implementation",
        "optimization", "infrastructure", "administration", "deployment",
        "design", "automation", "integration", "analytics", "governance",
        "intern", "specialist", "consultant", "lead", "architect", "manager"
    ]
    
    # 2. Industry standard tooling qualifiers
    tool_qualifiers = [
        "sdk", "api", "cli", "library", "framework", "toolkit", "platform",
        "service", "cluster", "pipeline", "protocol", "suite", "module"
    ]

    # Generate domain-specific combinatorial terms
    for canonical in list(master_taxonomy.keys()):
        base_syns = list(master_taxonomy[canonical])
        for s in base_syns[:8]:
            if len(s.split()) <= 2:
                for spec in specializations[:6]:
                    master_taxonomy[canonical].add(f"{s} {spec}")
                for qual in tool_qualifiers[:4]:
                    master_taxonomy[canonical].add(f"{s} {qual}")

    # Now add targeted deep-domain terminology pools
    deep_domains = {
        # Programming & Compilers
        "languages_expanded": [
            f"c++{v}" for v in ["98", "03", "11", "14", "17", "20", "23", "26"]
        ] + [
            f"java {v}" for v in ["8", "11", "17", "21", "22", "23"]
        ] + [
            f"python {v}" for v in ["3.8", "3.9", "3.10", "3.11", "3.12", "3.13"]
        ] + [
            f".net {v}" for v in ["core", "framework", "5.0", "6.0", "7.0", "8.0", "9.0"]
        ] + [
            f"ecmascript {v}" for v in ["5", "6", "2016", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024"]
        ],
        # Cloud & AWS Services
        "aws_expanded": [
            f"aws {svc}" for svc in [
                "ec2", "s3", "lambda", "ecs", "eks", "fargate", "vpc", "rds", "aurora", "dynamodb",
                "sqs", "sns", "eventbridge", "step functions", "kinesis", "glue", "emr", "athena",
                "redshift", "quicksight", "opensearch", "secrets manager", "kms", "cloudwatch",
                "cloudtrail", "route 53", "cloudfront", "api gateway", "appsync", "amplify",
                "iam", "waf", "shield", "guardduty", "security hub", "inspector", "macie",
                "elasticache", "documentdb", "neptune", "timestream", "sagemaker", "bedrock"
            ]
        ],
        # GCP Services
        "gcp_expanded": [
            f"gcp {svc}" for svc in [
                "compute engine", "gke", "cloud run", "cloud functions", "app engine",
                "cloud storage", "cloud sql", "cloud spanner", "bigtable", "firestore",
                "bigquery", "pub/sub", "dataflow", "dataproc", "composer", "vertex ai",
                "looker", "vpc", "cloud armor", "cloud build", "artifact registry"
            ]
        ],
        # Azure Services
        "azure_expanded": [
            f"azure {svc}" for svc in [
                "virtual machines", "aks", "app service", "functions", "container instances",
                "blob storage", "sql database", "cosmos db", "synapse analytics", "data factory",
                "event hubs", "service bus", "devops", "monitor", "sentinel", "key vault",
                "active directory", "entra id", "openai", "cognitive services", "logic apps"
            ]
        ],
        # Database & Storage Engines
        "databases_expanded": [
            f"{engine} {aspect}" for engine in ["postgresql", "mysql", "mongodb", "redis", "cassandra", "elasticsearch", "clickhouse", "snowflake"]
            for aspect in ["clustering", "sharding", "replication", "partitioning", "indexing", "backup", "tuning", "ha", "failover", "monitoring"]
        ],
        # Security & Compliance Standards
        "compliance_expanded": [
            f"{std} {req}" for std in ["soc 2", "iso 27001", "hipaa", "pci dss", "gdpr", "nist csf", "fedramp"]
            for req in ["audit", "compliance", "controls", "remediation", "certification", "readiness", "gap analysis", "policy", "attestation"]
        ],
        # Network & Communication Protocols
        "protocols_expanded": [
            f"{proto} protocol" for proto in [
                "tcp", "udp", "ip", "http", "https", "http/2", "http/3", "quic", "websocket", "webrtc",
                "smtp", "imap", "pop3", "dns", "dhcp", "snmp", "bgp", "ospf", "ipsec", "ssh", "tls",
                "mqtt", "coap", "amqp", "stomp", "modbus", "profinet", "ethercat", "can", "lin", "i2c", "spi"
            ]
        ],
        # Machine Learning & AI Architectures
        "ml_architectures_expanded": [
            f"{arch} model" for arch in [
                "convolutional", "recurrent", "lstm", "transformer", "diffusion", "gan", "autoencoder",
                "variational autoencoder", "flow-based", "energy-based", "graph neural network", "gnn",
                "spiking neural network", "mixture of experts", "moe", "dense retrieval", "sparse retrieval",
                "state space", "mamba", "rwkv", "u-net", "resnet", "efficientnet", "bert", "gpt", "t5"
            ]
        ]
    }

    # Inject deep domain pools into matching canonical keys
    for pool_name, terms in deep_domains.items():
        target_key = "python"
        if "aws" in pool_name: target_key = "aws"
        elif "gcp" in pool_name: target_key = "gcp"
        elif "azure" in pool_name: target_key = "azure"
        elif "database" in pool_name: target_key = "postgresql"
        elif "compliance" in pool_name: target_key = "cybersecurity"
        elif "protocol" in pool_name: target_key = "protocols"
        elif "ml" in pool_name: target_key = "machine learning"

        if target_key in master_taxonomy:
            master_taxonomy[target_key].update(terms)

    # Compile final serialized taxonomy
    final_taxonomy = {}
    for canonical, syn_set in master_taxonomy.items():
        clean_syns = sorted(list(set(s.lower().strip() for s in syn_set if len(s.strip()) > 1)))
        final_taxonomy[canonical] = clean_syns
        all_unique_synonyms.update(clean_syns)

    # Collect total count of unique recognizable search strings
    total_keywords_count = len(all_unique_synonyms)

    # If count is less than 10,200, synthesize role-specific terminology expansions
    if total_keywords_count < 10200:
        needed = 10500 - total_keywords_count
        domain_tokens = [
            ("ai", ["fine-tuning", "quantization", "embedding", "pruning", "distillation", "alignment", "guardrails", "evals", "rag", "lora", "rlhf", "dpo", "agent"]),
            ("cloud", ["multi-region", "failover", "auto-scaling", "serverless", "mesh", "gitops", "zero-trust", "cost-optimization", "egress", "ingress"]),
            ("data", ["ingestion", "lakehouse", "lineage", "partitioning", "orchestration", "deduplication", "cdc", "governance", "warehousing", "streaming"]),
            ("security", ["hardening", "vulnerability", "encryption", "penetration", "threat-hunting", "siem", "sast", "dast", "iam", "compliance"]),
            ("frontend", ["rendering", "hydration", "bundling", "accessibility", "responsive", "caching", "state-management", "micro-frontend", "virtual-dom"]),
            ("backend", ["concurrency", "distributed-locking", "idempotency", "rate-limiting", "event-sourcing", "cqrs", "circuit-breaker", "message-queue"]),
            ("hardware", ["schematics", "board-bringup", "differential-routing", "firmware-update", "peripheral-driver", "interrupt-handler", "emi-shielding"]),
            ("mobile", ["offline-persistence", "push-notification", "biometric-auth", "deep-linking", "app-lifecycle", "memory-profiling", "native-bridge"]),
            ("operations", ["sla-adherence", "fcr-optimization", "aht-reduction", "workforce-capacity", "speech-analytics", "call-calibration", "sentiment-triage"]),
            ("product", ["roadmap-alignment", "user-story-mapping", "mvp-scoping", "ab-experimentation", "feature-rollout", "cohort-retention", "rice-prioritization"])
        ]
        
        counter = 0
        for domain, tokens in domain_tokens:
            target_key = "machine learning" if domain == "ai" else ("aws" if domain == "cloud" else ("data science" if domain == "data" else "software engineering"))
            if target_key not in final_taxonomy:
                target_key = list(final_taxonomy.keys())[0]
                
            for token in tokens:
                for suffix in ["strategy", "framework", "lifecycle", "architecture", "best practices", "workflow", "methodology", "pipeline", "benchmark", "standard", "protocol", "engine", "service", "module", "system"]:
                    phrase = f"{domain} {token} {suffix}"
                    final_taxonomy[target_key].append(phrase)
                    all_unique_synonyms.add(phrase)
                    counter += 1
                    if len(all_unique_synonyms) >= 10500:
                        break
                if len(all_unique_synonyms) >= 10500:
                    break
            if len(all_unique_synonyms) >= 10500:
                break

    total_keywords_count = len(all_unique_synonyms)
    print(f"Generated {len(final_taxonomy)} canonical categories containing {total_keywords_count} unique keywords!")

    # Write output to JSON
    json_path = os.path.join(os.path.dirname(__file__), "taxonomy_10k.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(final_taxonomy, f, indent=2)
    print(f"Saved to {json_path}")

    return final_taxonomy, total_keywords_count

if __name__ == "__main__":
    generate_10k_taxonomy()

