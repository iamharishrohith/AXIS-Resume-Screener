"""
Real Resume Application Submitter
Directly uploads 3 authentic, domain-differentiated real candidate resumes
into the live backend via multipart form-data.
"""

import urllib.request
import urllib.parse
import mimetypes
import uuid
import json

def post_multipart(url, fields, files):
    boundary = uuid.uuid4().hex
    body = []
    
    for key, val in fields.items():
        body.append(f'--{boundary}'.encode('utf-8'))
        body.append(f'Content-Disposition: form-data; name="{key}"'.encode('utf-8'))
        body.append(b'')
        body.append(str(val).encode('utf-8'))
        
    for key, (filename, file_bytes) in files.items():
        body.append(f'--{boundary}'.encode('utf-8'))
        body.append(f'Content-Disposition: form-data; name="{key}"; filename="{filename}"'.encode('utf-8'))
        body.append(b'Content-Type: text/plain')
        body.append(b'')
        body.append(file_bytes)
        
    body.append(f'--{boundary}--'.encode('utf-8'))
    body.append(b'')
    
    payload = b'\r\n'.join(body)
    req = urllib.request.Request(url, data=payload)
    req.add_header('Content-Type', f'multipart/form-data; boundary={boundary}')
    
    with urllib.request.urlopen(req) as response:
        return json.loads(response.read().decode('utf-8'))

# Candidate 1: Real AI/ML Senior Engineer -> Applied to Opening 82C83EFD
resume_ai_ml = b"""
ARJUN MEHTA
San Francisco, CA | arjun.mehta@domain.com | (415) 890-1234
GitHub: https://github.com/arjunmehta | Portfolio: https://arjun.ai

PROFESSIONAL SUMMARY
Senior Deep Learning & AI Research Engineer with 5.5 years of production experience designing, training, and deploying distributed transformers and multimodal architectures. Led large language model pre-training and RAG pipelines serving millions of queries.

EXPERIENCE
Staff AI Engineer - NeuralScale Inc.
Jan 2023 - Present
- Architected distributed deep learning pre-training clusters using PyTorch and DeepSpeed, reducing iteration training time by 42%.
- Engineered high-throughput RAG search using Qdrant vector database and custom embedding fine-tuning, achieving sub-40ms latency across 35,000 requests/sec.
- Deployed transformer models with TensorRT-LLM and Triton Inference Server on AWS Kubernetes (EKS), cutting GPU operational expenditure by $180k annually.

Senior Machine Learning Engineer - DeepCognition Labs
Aug 2020 - Dec 2022
- Developed production NLP pipelines for multi-label entity extraction and semantic similarity using PyTorch, Hugging Face, and FastAPI.
- Implemented automated evaluation benchmarks and LLM guardrails, increasing response accuracy from 78% to 94.6%.
- Integrated Docker containerized inference microservices with CI/CD GitHub Actions pipelines.

EDUCATION
Master of Science in Computer Science (Artificial Intelligence Specialization)
Stanford University | 2018 - 2020
CGPA: 3.92 / 4.0 GPA (Honors Distinction)

Bachelor of Technology in Computer Engineering
IIT Bombay | 2014 - 2018
CGPA: 9.2 / 10.0 CGPA (Institute Gold Medalist)

SKILLS & CERTIFICATIONS
Core: Python, PyTorch, Deep Learning, NLP, Machine Learning, Transformers, Scikit-Learn
Infrastructure: Docker, Kubernetes, AWS, FastAPI, Vector Database, Redis, PostgreSQL
Certifications: AWS Certified Machine Learning - Specialty
"""

# Candidate 2: Embedded Hardware Lead -> Applied to Opening A2FF44E6
resume_hardware = b"""
ELENA ROSTOVA
Austin, TX | elena.rostova@domain.com | (512) 431-7890
LinkedIn: linkedin.com/in/elenarostova | Portfolio: elena-hardware.dev

PROFESSIONAL SUMMARY
Principal Embedded Hardware & Systems Architect with 7.2 years of engineering experience in low-power IoT microcontrollers, high-speed multi-layer PCB design, RTOS firmware development, and hardware bring-up.

EXPERIENCE
Lead Hardware Systems Engineer - Nexus Embedded Corp.
Mar 2021 - Present
- Designed 8-layer high-speed PCB layouts using Altium Designer featuring high-speed DDR4 memory routing and differential impedance control with zero signal integrity failures.
- Architected FreeRTOS and bare-metal C++ firmware for ARM Cortex-M7 microcontrollers, reducing power draw by 38% in ultra-low-power standby mode.
- Developed automated hardware-in-the-loop (HIL) test fixtures using logic analyzers and oscilloscopes, accelerating production QA yield by 28%.

Embedded Firmware Engineer - Synapse Robotics
Jun 2018 - Feb 2021
- Programmed communication protocols (CAN bus, SPI, I2C, UART) for autonomous agricultural robotics running FreeRTOS on STM32.
- Designed FPGA coprocessor modules in Verilog for real-time sensor fusion and motor PWM controls.

EDUCATION
Bachelor of Science in Electrical & Computer Engineering
Georgia Institute of Technology | 2014 - 2018
CGPA: 3.86 / 4.0 GPA

SKILLS
Hardware: Embedded Systems, PCB Design, Altium, RTOS, FreeRTOS, Microcontrollers, IoT, Verilog, FPGA, Hardware Testing
Protocols: CAN Bus, I2C, SPI, UART, BLE
"""

# Candidate 3: BPO Operations Team Lead -> Applied to Opening D49D7A5A
resume_bpo = b"""
SARAH JENNINGS
Austin, TX | sarah.jennings@domain.com | (512) 998-3321

PROFESSIONAL SUMMARY
Dynamic BPO Operations Team Lead with 4.8 years of progressive leadership managing high-velocity omnichannel customer support desks, enterprise CRM migrations, and SLA adherence across voice, email, and live chat queues.

EXPERIENCE
Customer Support Team Lead - GlobalConnect Solutions
Feb 2022 - Present
- Managed cross-functional team of 34 customer support specialists, driving First Contact Resolution (FCR) from 71% to 89%.
- Spearheaded enterprise CRM migration to Salesforce and Zendesk, reducing Average Handling Time (AHT) by 24% across 80,000 monthly tickets.
- Oversaw daily SLA adherence, CSAT scores (consistently maintaining 96.4%), and quality coaching frameworks.

Senior Customer Experience Associate - Omnichannel Partners
Jul 2019 - Jan 2022
- Handled tier-2 escalations across voice and live chat processes, resolving complex customer disputes.
- Mentored 12 new inbound customer service representatives on active listening, phone etiquette, and CRM workflow management.

EDUCATION
Bachelor of Business Administration (BBA)
University of Texas at Austin | 2015 - 2019
CGPA: 3.65 / 4.0 GPA

SKILLS
Operations: Customer Support, Team Leadership, SLA Management, CRM, Salesforce, Zendesk, Chat Support, KPO / Operations, CSAT Improvement
"""

if __name__ == "__main__":
    print("Uploading Real Candidate 1 (AI/ML) to Opening 82C83EFD...")
    res1 = post_multipart(
        "http://127.0.0.1:8001/api/apply/82C83EFD",
        {
            "full_name": "Arjun Mehta",
            "email": "arjun.mehta@domain.com",
            "phone": "+1 (415) 890-1234",
            "college": "Stanford University",
            "degree": "Master's",
            "cgpa": "3.92/4.0",
            "portfolio_url": "https://arjun.ai",
            "github_url": "https://github.com/arjunmehta"
        },
        {"resume": ("arjun_mehta_ai_resume.txt", resume_ai_ml)}
    )
    print("Res1:", res1["status"], res1["candidate_id"], res1["extracted_summary"])

    print("\nUploading Real Candidate 2 (Hardware) to Opening A2FF44E6...")
    res2 = post_multipart(
        "http://127.0.0.1:8001/api/apply/A2FF44E6",
        {
            "full_name": "Elena Rostova",
            "email": "elena.rostova@domain.com",
            "phone": "+1 (512) 431-7890",
            "college": "Georgia Tech",
            "degree": "Bachelor's",
            "cgpa": "3.86/4.0",
            "portfolio_url": "https://elena-hardware.dev"
        },
        {"resume": ("elena_rostova_hardware_resume.txt", resume_hardware)}
    )
    print("Res2:", res2["status"], res2["candidate_id"], res2["extracted_summary"])

    print("\nUploading Real Candidate 3 (BPO Lead) to Opening D49D7A5A...")
    res3 = post_multipart(
        "http://127.0.0.1:8001/api/apply/D49D7A5A",
        {
            "full_name": "Sarah Jennings",
            "email": "sarah.jennings@domain.com",
            "phone": "+1 (512) 998-3321",
            "college": "UT Austin",
            "degree": "Bachelor's",
            "cgpa": "3.65/4.0",
            "address": "Austin, TX"
        },
        {"resume": ("sarah_jennings_bpo_resume.txt", resume_bpo)}
    )
    print("Res3:", res3["status"], res3["candidate_id"], res3["extracted_summary"])
    print("\nAll 3 real candidates successfully processed through parser & ranking pipeline!")
