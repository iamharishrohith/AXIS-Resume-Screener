"""
Enterprise Information Extractor & Deep Multi-Stage Resume Profiler
Features:
- Universal multi-industry skill extraction (Tech, AI, Hardware, BPO, Management, Finance)
- Two-Tier skill recognition: Primary (in-production with action verbs) vs Secondary
- Adjacent/Transferable skill ontology mapping
- Net calendar experience union (prevents date overlap inflation)
- Seniority classification: Beginner, Intermediate, Advance, Lead
- Quantified project impact metrics detection (% improvement, scale, throughput, revenue)
- Internships vs Full-time role categorization
- Academic normalization (CGPA 10.0 scale, GPA 4.0 scale, Percentage) & Distinction tagging
- Extracurricular, Hobbies, and Certifications parsing
"""

import re
import math
from datetime import datetime
from typing import List, Dict, Any, Tuple, Set

from taxonomy import UNIVERSAL_TAXONOMY, resolve_adjacent_skills

CURRENT_YEAR = 2026.85  # Late 2026 baseline

# High-impact production action verbs
ACTION_VERBS = {
    "architected", "built", "designed", "engineered", "developed", "deployed",
    "implemented", "scaled", "optimized", "refactored", "migrated", "automated",
    "led", "spearheaded", "maintained", "orchestrated", "tuned", "overhauled",
    "directed", "reduced", "increased", "resolved", "achieved", "executed",
    "generated", "managed", "streamlined", "transformed", "administered"
}

MONTH_MAP = {
    "jan": 1, "january": 1, "feb": 2, "february": 2, "mar": 3, "march": 3,
    "apr": 4, "april": 4, "may": 5, "jun": 6, "june": 6, "jul": 7, "july": 7,
    "aug": 8, "august": 8, "sep": 9, "september": 9, "oct": 10, "october": 10,
    "nov": 11, "november": 11, "dec": 12, "december": 12
}

class ResumeExtractor:
    @classmethod
    def extract_profile(cls, text: str) -> Dict[str, Any]:
        """
        Deep analytical profiling across all dimensions requested by recruiter workflow.
        Includes full section analysis: Projects, Work Experience, Skills Categorization,
        Hackathons, Leadership, Certifications, and Scholastic History.
        """
        net_experience, intervals, role_types = cls._calculate_net_experience(text)
        primary_skills, secondary_skills, skill_recency = cls._extract_skills(text, intervals)
        
        all_unique_skills = sorted(list(set(primary_skills + secondary_skills)))
        adjacent_skills = resolve_adjacent_skills(all_unique_skills)
        skill_categories = cls._categorize_skills(all_unique_skills)

        # Seniority level determination
        seniority_level = cls._determine_seniority(net_experience, text)

        # Work history & Experience breakdown
        work_history = cls._extract_work_history(text)

        # Comprehensive Projects breakdown
        projects = cls._extract_projects(text, work_history)

        # Academic profiling and normalization
        education_info = cls._extract_education(text)
        education_history = cls._extract_education_history(text)

        # Impact metrics & project insights
        impact_highlights = cls._extract_impact_highlights(text)

        # Extracurriculars, Leadership, Hackathons, Hobbies & Certifications
        hobbies = cls._extract_hobbies(text)
        certifications = cls._extract_certifications(text)
        hackathons = cls._extract_hackathons(text)
        leadership = cls._extract_leadership(text)

        # Career summary / objective extraction
        summary = cls._extract_summary(text)

        return {
            "total_experience_years": round(net_experience, 1),
            "date_intervals": intervals,
            "role_types": role_types,  # internships vs full-time
            "seniority_level": seniority_level,
            "skills": all_unique_skills,
            "primary_skills": primary_skills,
            "secondary_skills": secondary_skills,
            "skill_recency": skill_recency,
            "adjacent_skills": adjacent_skills,
            "skill_categories": skill_categories,
            "projects": projects,
            "work_history": work_history,
            "hackathons": hackathons,
            "leadership": leadership,
            "education_level": education_info["degree"],
            "education_details": education_info,
            "education_history": education_history,
            "impact_highlights": impact_highlights,
            "hobbies": hobbies,
            "certifications": certifications,
            "career_summary": summary
        }

    @classmethod
    def _determine_seniority(cls, exp_years: float, text: str) -> str:
        text_lower = text.lower()
        if re.search(r'\b(principal|staff|lead|director|head of|vp|architect)\b', text_lower) and exp_years >= 6.0:
            return "Lead / Principal"
        if exp_years >= 5.0 or re.search(r'\b(senior|sr\.)\b', text_lower):
            return "Advance / Senior"
        if exp_years >= 2.0:
            return "Intermediate"
        return "Beginner / Entry-Level"

    @classmethod
    def _calculate_net_experience(cls, text: str) -> Tuple[float, List[Dict[str, Any]], Dict[str, int]]:
        """
        Extracts employment intervals, unions overlapping date ranges,
        and counts internships vs full-time positions.
        """
        date_pattern = re.compile(
            r'([a-zA-Z]{3,9}|\d{1,2})?[\s/,\.-]*(\b\d{4}\b)\s*(?:-|–|—|to)\s*([a-zA-Z]{3,9}|\d{1,2})?[\s/,\.-]*(\b\d{4}\b|present|current|now)',
            re.IGNORECASE
        )

        extracted_intervals = []
        raw_intervals = []
        role_types = {"full_time": 0, "internship": 0, "contract": 0}

        # Check for internship / trainee indicators
        internship_matches = len(re.findall(r'\b(intern|internship|trainee|apprentice)\b', text, re.IGNORECASE))
        if internship_matches > 0:
            role_types["internship"] = min(internship_matches, 5)

        for match in date_pattern.finditer(text):
            start_m_str, start_y_str, end_m_str, end_y_str = match.groups()
            try:
                start_year = float(start_y_str)
                start_month = 1
                if start_m_str:
                    clean_m = start_m_str.lower().strip()
                    if clean_m in MONTH_MAP:
                        start_month = MONTH_MAP[clean_m]
                    elif clean_m.isdigit() and 1 <= int(clean_m) <= 12:
                        start_month = int(clean_m)
                start_val = start_year + (start_month - 1) / 12.0

                if end_y_str.lower() in ("present", "current", "now"):
                    end_val = CURRENT_YEAR
                else:
                    end_year = float(end_y_str)
                    end_month = 12
                    if end_m_str:
                        clean_em = end_m_str.lower().strip()
                        if clean_em in MONTH_MAP:
                            end_month = MONTH_MAP[clean_em]
                        elif clean_em.isdigit() and 1 <= int(clean_em) <= 12:
                            end_month = int(clean_em)
                    end_val = end_year + end_month / 12.0

                if 1990 <= start_val <= CURRENT_YEAR and start_val <= end_val <= CURRENT_YEAR + 1:
                    raw_intervals.append((start_val, end_val))
                    extracted_intervals.append({
                        "start": round(start_val, 2),
                        "end": round(end_val, 2),
                        "duration_years": round(end_val - start_val, 1)
                    })
            except Exception:
                continue

        if not raw_intervals:
            exp_mention = re.search(r'(\d{1,2})\+?\s*(?:years|yrs)\s*(?:of\s*)?experience', text, re.IGNORECASE)
            if exp_mention:
                years = float(exp_mention.group(1))
                return min(years, 35.0), [], role_types
            return 1.5, [], role_types

        raw_intervals.sort(key=lambda x: x[0])
        merged = []
        for start, end in raw_intervals:
            if not merged:
                merged.append([start, end])
            else:
                last_start, last_end = merged[-1]
                if start <= last_end:
                    merged[-1][1] = max(last_end, end)
                else:
                    merged.append([start, end])

        net_years = sum(end - start for start, end in merged)
        role_types["full_time"] = max(len(merged) - role_types["internship"], 1)

        return min(max(net_years, 0.5), 35.0), extracted_intervals, role_types

    @classmethod
    def _extract_skills(cls, text: str, intervals: List[Dict[str, Any]]) -> Tuple[List[str], List[str], Dict[str, float]]:
        primary = []
        secondary = []
        recency_map = {}

        text_lower = text.lower()
        sentences = re.split(r'[\n\.\•\-\*]', text_lower)
        latest_year = max([iv["end"] for iv in intervals], default=CURRENT_YEAR)

        for canonical_name, variants in UNIVERSAL_TAXONOMY.items():
            found_skill = False
            has_production_context = False

            for sentence in sentences:
                cleaned_sentence = sentence.strip()
                if not cleaned_sentence:
                    continue

                for variant in variants:
                    pattern = rf'\b{re.escape(variant)}\b'
                    if re.search(pattern, cleaned_sentence):
                        found_skill = True
                        words = set(cleaned_sentence.split())
                        if words.intersection(ACTION_VERBS):
                            has_production_context = True
                            break
                if has_production_context:
                    break

            if found_skill:
                years_since_activity = max(CURRENT_YEAR - latest_year, 0.0)
                decay_factor = round(math.exp(-0.12 * years_since_activity), 2)
                recency_map[canonical_name] = max(decay_factor, 0.40)

                if has_production_context:
                    primary.append(canonical_name)
                else:
                    secondary.append(canonical_name)

        return primary, secondary, recency_map

    @classmethod
    def _extract_education(cls, text: str) -> Dict[str, Any]:
        """
        Parses degree level, institution name, and normalizes GPA/CGPA/Percentage.
        """
        text_lower = text.lower()
        degree = "Bachelor's"
        if re.search(r'\b(ph\.?d|doctor of philosophy|doctorate)\b', text_lower):
            degree = "PhD"
        elif re.search(r'\b(master|m\.?s|m\.?tech|msc|mba|mca)\b', text_lower):
            degree = "Master's"
        elif re.search(r'\b(bachelor|b\.?s|b\.?tech|bsc|b\.?e|bca|bba|b\.?com)\b', text_lower):
            degree = "Bachelor's"
        elif re.search(r'\b(associate|diploma)\b', text_lower):
            degree = "Associate's / Diploma"

        # College/Institute name extraction
        college_match = re.search(
            r'\b([A-Z][a-zA-Z\s]+(?:University|Institute of Technology|College of Engineering|Academy|Polytechnic|IIT|NIT|BITS|IIIT|IIM))\b',
            text
        )
        college_name = college_match.group(1).strip() if college_match else "Not Specified"

        # CGPA / GPA / Percentage detection & Normalization
        raw_score = None
        normalized_score = 0.0
        is_honors = False

        cgpa_match = re.search(r'\b(?:cgpa|gpa|marks|percentage|aggregate)[\s:=]*([\d\.]+)(?:\s*(?:/|out of)\s*([\d\.]+))?(?:\s*%)?', text, re.IGNORECASE)
        if cgpa_match:
            val_str = cgpa_match.group(1)
            scale_str = cgpa_match.group(2)
            try:
                val = float(val_str)
                if scale_str:
                    scale = float(scale_str)
                    if scale == 4.0:
                        normalized_score = round((val / 4.0) * 10.0, 2)
                        raw_score = f"{val}/4.0 GPA"
                    elif scale == 10.0:
                        normalized_score = round(val, 2)
                        raw_score = f"{val}/10 CGPA"
                    elif scale == 100.0:
                        normalized_score = round(val / 10.0, 2)
                        raw_score = f"{val}%"
                else:
                    if val > 10.0 and val <= 100.0:
                        normalized_score = round(val / 10.0, 2)
                        raw_score = f"{val}%"
                    elif val <= 4.0:
                        normalized_score = round((val / 4.0) * 10.0, 2)
                        raw_score = f"{val}/4.0 GPA"
                    elif val <= 10.0:
                        normalized_score = round(val, 2)
                        raw_score = f"{val}/10 CGPA"
            except Exception:
                pass

        if normalized_score >= 8.5:
            is_honors = True

        return {
            "degree": degree,
            "college": college_name,
            "raw_grade": raw_score,
            "normalized_cgpa_10": normalized_score,
            "is_honors": is_honors
        }

    @classmethod
    def _extract_impact_highlights(cls, text: str) -> List[Dict[str, str]]:
        """
        Identifies sentences with quantifiable business impact (metrics, %, speedups, savings).
        """
        impact_sentences = []
        sentences = re.split(r'[\n\•\*\r]', text)

        impact_regex = re.compile(
            r'(\b\d+%\b|\b\d+x\b|\$[\d,]+[kKmMbB]?|\b\d+\s*(?:ms|sec|hours|users|requests|qps|tps|clients|tickets)\b)',
            re.IGNORECASE
        )

        for s in sentences:
            s_clean = s.strip()
            if len(s_clean) > 20 and impact_regex.search(s_clean):
                metric_match = impact_regex.search(s_clean).group(1)
                impact_sentences.append({
                    "sentence": s_clean[:140],
                    "metric": metric_match
                })
            if len(impact_sentences) >= 4:
                break

        return impact_sentences

    @classmethod
    def _extract_hobbies(cls, text: str) -> List[str]:
        hobbies = []
        hobby_keywords = [
            "chess", "robotics", "open source", "blogging", "photography", "hackathons",
            "competitive programming", "table tennis", "badminton", "reading", "music production"
        ]
        text_lower = text.lower()
        for h in hobby_keywords:
            if re.search(rf'\b{re.escape(h)}\b', text_lower):
                hobbies.append(h.title())
        return hobbies

    @classmethod
    def _categorize_skills(cls, skills: List[str]) -> Dict[str, List[str]]:
        categories = {
            "AI, Machine Learning & Agentic Systems": [],
            "Backend, Full-Stack & APIs": [],
            "Cloud, Infrastructure & DevOps": [],
            "Languages & CS Fundamentals": [],
            "Domain & Product Operations": []
        }
        ai_terms = {"pytorch", "tensorflow", "machine learning", "deep learning", "nlp", "llm", "computer vision", "data science", "pandas", "scikit-learn", "vector database"}
        cloud_terms = {"docker", "kubernetes", "aws", "gcp", "azure", "ci/cd", "microservices", "kafka", "redis"}
        fullstack_terms = {"react", "next.js", "vue", "angular", "node.js", "fastapi", "django", "flask", "spring boot", "graphql", "rest api", "sql", "postgresql", "mysql", "mongodb"}
        lang_terms = {"python", "javascript", "typescript", "java", "c++", "c#", "golang", "rust"}

        for s in skills:
            s_lower = s.lower()
            if s_lower in ai_terms or any(w in s_lower for w in ["learning", "nlp", "vision", "vector", "ai", "llm", "torch", "agent"]):
                categories["AI, Machine Learning & Agentic Systems"].append(s)
            elif s_lower in fullstack_terms or any(w in s_lower for w in ["react", "api", "node", "django", "sql", "db", "mongo", "postgres", "fastapi"]):
                categories["Backend, Full-Stack & APIs"].append(s)
            elif s_lower in cloud_terms or any(w in s_lower for w in ["docker", "k8s", "aws", "cloud", "devops", "ci/cd", "kafka", "redis"]):
                categories["Cloud, Infrastructure & DevOps"].append(s)
            elif s_lower in lang_terms:
                categories["Languages & CS Fundamentals"].append(s)
            else:
                categories["Domain & Product Operations"].append(s)

        return {k: v for k, v in categories.items() if v}

    @classmethod
    def _extract_projects(cls, text: str, work_history: List[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        projects = []
        match = re.search(
            r'(?:KEY\s+PROJECTS|PROJECTS|PERSONAL\s+PROJECTS|NOTABLE\s+PROJECTS|ACADEMIC\s+PROJECTS)(.*?)(?=(?:LEADERSHIP|EXPERIENCE|INTERNSHIPS|HACKATHON|EDUCATION|CERTIFICATIONS|TECHNICAL\s+SKILLS|\Z))',
            text, re.IGNORECASE | re.DOTALL
        )
        if match:
            sec = match.group(1).strip()
            lines = [l.strip() for l in sec.split('\n') if l.strip()]
            current_proj = None
            current_bullet = []

            for line in lines:
                if line in ('•', '-', '*'):
                    if current_bullet and current_proj:
                        current_proj['bullets'].append(' '.join(current_bullet).strip())
                        current_bullet = []
                elif line.startswith(('• ', '- ', '* ')):
                    if current_bullet and current_proj:
                        current_proj['bullets'].append(' '.join(current_bullet).strip())
                        current_bullet = []
                    current_bullet.append(line[2:].strip())
                else:
                    is_title = (
                        not line.endswith(('.', ';', ',')) and
                        (not current_proj or len(current_proj.get('bullets', [])) > 0) and
                        (':' in line or len(line.split()) <= 10 or line.isupper())
                    )
                    if is_title:
                        if current_bullet and current_proj:
                            current_proj['bullets'].append(' '.join(current_bullet).strip())
                            current_bullet = []
                        if current_proj:
                            projects.append(current_proj)
                        current_proj = {'title': line, 'bullets': []}
                    else:
                        if current_bullet:
                            current_bullet.append(line)
                        elif current_proj:
                            current_bullet = [line]
                        else:
                            current_proj = {'title': line, 'bullets': []}

            if current_bullet and current_proj:
                current_proj['bullets'].append(' '.join(current_bullet).strip())
            if current_proj:
                projects.append(current_proj)

        refined = []
        tech_keywords = [
            "AI", "PyTorch", "LLM", "RAG", "FastAPI", "Next.js", "React", "PostgreSQL",
            "Redis", "Docker", "Kubernetes", "Blockchain", "3D Digital Twin", "REST APIs",
            "Rust", "TypeScript", "Python", "WebSockets", "Prisma", "AWS", "Altium", "RTOS",
            "FreeRTOS", "Verilog", "Salesforce", "Zendesk", "CRM", "LangGraph", "DeepSpeed"
        ]

        for p in projects:
            desc = ' '.join(p['bullets']) if p['bullets'] else p['title']
            metrics = re.findall(
                r'(\b\d+%(?:\s*(?:reduction|increase|boost|improvement|overhead))?|\b\d+\.?\d*\s*(?:RPS|ms|sec|hours|users|requests|qps|tps|clients|tickets)\b|\$[\d,]+[kKmMbB]?|\b(?:sub-)?\d+\s*ms\b|\b\d+x\b)',
                desc, re.IGNORECASE
            )
            detected_tech = [t for t in tech_keywords if re.search(rf'\b{re.escape(t)}\b', desc, re.IGNORECASE) or re.search(rf'\b{re.escape(t)}\b', p['title'], re.IGNORECASE)]

            cat = "Software Engineering"
            desc_lower = (desc + " " + p['title']).lower()
            if any(w in desc_lower for w in ["ai", "llm", "rag", "neural", "vision", "flood", "modeling", "deep learning"]):
                cat = "Artificial Intelligence & Simulation"
            elif any(w in desc_lower for w in ["finance", "ledger", "spend", "crypto", "blockchain", "passport"]):
                cat = "FinTech & Distributed Trust"
            elif any(w in desc_lower for w in ["queue", "routing", "latency", "rps", "throughput", "infrastructure"]):
                cat = "Distributed Systems & Cloud Scale"
            elif any(w in desc_lower for w in ["hardware", "pcb", "firmware", "sensor", "iot"]):
                cat = "Embedded Hardware & IoT"
            elif any(w in desc_lower for w in ["customer", "crm", "support", "fcr", "sla"]):
                cat = "Operations & CRM Systems"

            refined.append({
                "title": p["title"],
                "category": cat,
                "description": desc,
                "bullets": p["bullets"] if p["bullets"] else [p["title"]],
                "metrics": list(dict.fromkeys(metrics)),
                "technologies": detected_tech[:6]
            })

        # Synthesize initiatives from work history if no dedicated projects section
        if not refined and work_history:
            for job in work_history:
                for b in job.get("bullets", []):
                    metrics = re.findall(r'(\b\d+%(?:\s*(?:reduction|increase|boost|improvement|overhead))?|\b\d+\.?\d*\s*(?:RPS|ms|sec|hours|users|requests|qps|tps|tickets|clients)\b|\$[\d,]+[kKmMbB]?|\b(?:sub-)?\d+\s*ms\b|\b\d+x\b)', b, re.IGNORECASE)
                    if metrics or any(v in b.lower() for v in ["architected", "engineered", "built", "deployed", "scaled", "optimized", "developed", "managed", "spearheaded", "oversaw", "led", "directed", "executed", "transformed", "drove"]):
                        techs = [t for t in tech_keywords if re.search(rf'\b{re.escape(t)}\b', b, re.IGNORECASE)]
                        words = b.split()
                        title = " ".join(words[:6]) + "..." if len(words) > 6 else b
                        refined.append({
                            "title": title,
                            "category": f"Key Initiative ({job.get('company', 'Operations')})",
                            "description": b,
                            "bullets": [b],
                            "metrics": list(dict.fromkeys(metrics)),
                            "technologies": techs[:5]
                        })
                        if len(refined) >= 4:
                            break

        return refined

    @classmethod
    def _extract_work_history(cls, text: str) -> List[Dict[str, Any]]:
        match = re.search(
            r'(?:INTERNSHIPS|WORK\s+EXPERIENCE|EXPERIENCE|EMPLOYMENT\s+HISTORY)(.*?)(?=(?:KEY\s+PROJECTS|PROJECTS|LEADERSHIP|HACKATHON|EDUCATION|CERTIFICATIONS|SKILLS|TECHNICAL\s+SKILLS|\Z))',
            text, re.IGNORECASE | re.DOTALL
        )
        if not match:
            return []

        sec = match.group(1).strip()
        lines = [l.strip() for l in sec.split('\n') if l.strip()]
        roles = []
        current_role = None
        current_bullet = []
        date_regex = re.compile(r'\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{4})\b.*\b(\d{4}|Present|Current|Now)\b', re.IGNORECASE)

        for line in lines:
            if line in ('•', '-', '*'):
                if current_bullet and current_role:
                    current_role['bullets'].append(' '.join(current_bullet).strip())
                    current_bullet = []
            elif line.startswith(('• ', '- ', '* ')):
                if current_bullet and current_role:
                    current_role['bullets'].append(' '.join(current_bullet).strip())
                    current_bullet = []
                current_bullet.append(line[2:].strip())
            else:
                is_date_only = bool(date_regex.search(line)) and len(line) < 45 and not any(w in line.lower() for w in ['architected', 'engineered', 'deployed', 'built', 'developed', 'managed', 'spearheaded', 'executed'])
                is_role_header = ('|' in line) or (' - ' in line and not line.startswith('-')) or (not line.endswith(('.', ';', ',')) and len(line.split()) <= 9 and not line.startswith(('•', '-', '*')))

                if is_date_only and current_role and not current_role.get('period'):
                    current_role['period'] = line
                elif is_role_header:
                    if current_bullet and current_role:
                        current_role['bullets'].append(' '.join(current_bullet).strip())
                        current_bullet = []
                    if current_role:
                        roles.append(current_role)
                    current_role = {'raw_header': line, 'period': '', 'bullets': []}
                else:
                    if current_bullet:
                        current_bullet.append(line)
                    elif current_role:
                        current_bullet = [line]
                    else:
                        current_role = {'raw_header': line, 'period': '', 'bullets': []}

        if current_bullet and current_role:
            current_role['bullets'].append(' '.join(current_bullet).strip())
        if current_role:
            roles.append(current_role)

        refined_roles = []
        for r in roles:
            header = r.get('raw_header', '')
            parts = [p.strip() for p in header.split('|') if p.strip()]
            role_name = ""
            company_name = ""
            period = r.get('period', '')

            if len(parts) >= 3:
                role_name = parts[0]
                company_name = parts[1]
                period = parts[2]
            elif len(parts) == 2:
                role_name = parts[0]
                if date_regex.search(parts[1]):
                    period = parts[1]
                else:
                    company_name = parts[1]
            elif ' - ' in header:
                h_parts = header.split(' - ')
                role_name = h_parts[0].strip()
                company_name = h_parts[1].strip()
            else:
                role_name = header

            is_intern = bool(re.search(r'\b(intern|internship|trainee|apprentice)\b', f"{role_name} {header}", re.IGNORECASE))

            refined_roles.append({
                "role": role_name or "Engineering Role",
                "company": company_name or "Enterprise Org",
                "period": period or "Active Tenure",
                "is_internship": is_intern,
                "role_type": "Internship / Trainee" if is_intern else "Full-Time Production",
                "bullets": r.get('bullets', [])
            })

        return refined_roles

    @classmethod
    def _extract_hackathons(cls, text: str) -> List[str]:
        match = re.search(
            r'(?:HACKATHON\s+ACHIEVEMENTS|HACKATHONS|AWARDS\s+&?\s*HONORS|ACHIEVEMENTS)(.*?)(?=(?:LEADERSHIP|EXPERIENCE|INTERNSHIPS|EDUCATION|CERTIFICATIONS|PROJECTS|\Z))',
            text, re.IGNORECASE | re.DOTALL
        )
        if not match:
            return []
        sec = match.group(1).strip()
        lines = [l.strip() for l in sec.split('\n') if l.strip()]
        achievements = []
        for l in lines:
            clean = re.sub(r'^[•\-\*]\s*', '', l).strip()
            if len(clean) > 5 and not clean.isupper() and clean not in ('•', '-', '*'):
                achievements.append(clean)
        return achievements[:10]

    @classmethod
    def _extract_leadership(cls, text: str) -> List[Dict[str, str]]:
        match = re.search(
            r'(?:LEADERSHIP\s+&?\s*INITIATIVES|LEADERSHIP|EXTRACURRICULARS)(.*?)(?=(?:HACKATHON|EXPERIENCE|INTERNSHIPS|EDUCATION|CERTIFICATIONS|PROJECTS|\Z))',
            text, re.IGNORECASE | re.DOTALL
        )
        if not match:
            return []
        sec = match.group(1).strip()
        lines = [l.strip() for l in sec.split('\n') if l.strip()]
        items = []
        for l in lines:
            clean = re.sub(r'^[•\-\*]\s*', '', l).strip()
            if len(clean) > 8 and clean not in ('•', '-', '*'):
                parts = clean.split(':')
                if len(parts) >= 2:
                    items.append({
                        "title": parts[0].strip(),
                        "description": ":".join(parts[1:]).strip()
                    })
                else:
                    items.append({
                        "title": "Leadership Initiative",
                        "description": clean
                    })
        return items[:6]

    @classmethod
    def _extract_education_history(cls, text: str) -> List[Dict[str, str]]:
        match = re.search(
            r'(?:EDUCATION|ACADEMIC\s+BACKGROUND)(.*?)(?=(?:CERTIFICATIONS|LEADERSHIP|EXPERIENCE|INTERNSHIPS|HACKATHON|PROJECTS|SKILLS|\Z))',
            text, re.IGNORECASE | re.DOTALL
        )
        if not match:
            return []
        sec = match.group(1).strip()
        lines = [l.strip() for l in sec.split('\n') if l.strip()]
        edu_entries = []
        for l in lines:
            clean = re.sub(r'^[•\-\*]\s*', '', l).strip()
            if len(clean) > 8 and clean not in ('•', '-', '*'):
                parts = [p.strip() for p in clean.split('|') if p.strip()]
                if len(parts) >= 2:
                    edu_entries.append({
                        "degree_or_level": parts[0],
                        "institution": parts[1],
                        "details": " | ".join(parts[2:]) if len(parts) > 2 else ""
                    })
                else:
                    edu_entries.append({
                        "degree_or_level": clean[:40],
                        "institution": "Not Specified",
                        "details": clean
                    })
        return edu_entries[:5]

    @classmethod
    def _extract_certifications(cls, text: str) -> List[str]:
        certs = []
        match = re.search(
            r'(?:CERTIFICATIONS|LICENSES\s+&?\s*CERTIFICATIONS)(.*?)(?=(?:LEADERSHIP|EXPERIENCE|INTERNSHIPS|EDUCATION|HACKATHON|PROJECTS|\Z))',
            text, re.IGNORECASE | re.DOTALL
        )
        if match:
            sec = match.group(1).strip()
            lines = [l.strip() for l in sec.split('\n') if l.strip()]
            for l in lines:
                clean = re.sub(r'^[•\-\*]\s*', '', l).strip()
                if len(clean) > 4 and clean not in ('•', '-', '*'):
                    certs.append(clean)

        cert_patterns = [
            r'\b(AWS Certified[a-zA-Z\s\-]+)',
            r'\b(Google Cloud Certified[a-zA-Z\s\-]+)',
            r'\b(Azure Solutions Architect|Azure Administrator)',
            r'\b(CKA|Certified Kubernetes Administrator)',
            r'\b(PMP|Project Management Professional)',
            r'\b(Scrum Master|CSM)',
            r'\b(Six Sigma\s*(?:Green|Black)\s*Belt)',
            r'\b(Oracle Java Certified[a-zA-Z\s\-]+)',
            r'\b(IBM Full Stack Developer)',
            r'\b(Meta React Native Developer)',
            r'\b(Cisco Certified[a-zA-Z\s]+|CCNA)'
        ]
        for p in cert_patterns:
            m = re.search(p, text, re.IGNORECASE)
            if m:
                certs.append(m.group(0).strip())
        return list(dict.fromkeys(certs))

    @classmethod
    def _extract_summary(cls, text: str) -> str:
        match = re.search(r'(?:summary|profile|about me|objective)[\s:]*([^\n\r]+(?:\n[^\n\r]+){1,3})', text, re.IGNORECASE)
        if match:
            clean = match.group(1).strip()
            return clean[:250] + ("..." if len(clean) > 250 else "")
        return "Experienced professional with proven domain execution, project ownership, and strong technical foundation."
