import sys, asyncio, json
sys.path.insert(0, r"d:\Shortfundly\ai-resume-screener\backend")
from app import get_candidates_for_opening

async def main():
    res = await get_candidates_for_opening("C3115CF5")
    print("Opening:", res["opening"]["title"])
    print("Must-have skills:", res["opening"]["must_have_skills"])
    print("Min experience years:", res["opening"]["min_experience_years"])
    print("=" * 60)
    for c in res["ranked_candidates"]:
        print(f"Rank #{c.get('rank')}: {c['applicant_metadata']['full_name']} ({c['candidate_id']}) -> Overall: {c.get('overall_score')}%")
        print(f"  Semantic Match: {c.get('semantic_score')}% (Weight 30%)")
        print(f"  Skill Score: {c.get('skill_score')}% (Weight 25%)")
        print(f"  Experience Score: {c.get('experience_score')}% (Weight 20%)")
        print(f"  Academic Score: {c.get('academic_score')}% (Weight 10%)")
        print(f"  Impact Deliverables: {c.get('impact_score')}% (Weight 15%)")
        print(f"  SVM Hyperplane Distance / Confidence: {c.get('svm_confidence')}")
        print(f"  Matched Must-Have: {c.get('matched_must_have')} | Missing: {c.get('missing_must_have')}")
        print(f"  Adjacent Skills Applied: {c.get('adjacent_applied')}")
        print(f"  Experience: {c.get('total_experience_years')} yrs")
        print(f"  Radar: {c.get('radar')}")
        print(f"  Production Authenticity: {c.get('production_authenticity', {}).get('classification')} (Score: {c.get('production_authenticity', {}).get('rigor_score')})")
        print(f"  Career Velocity: {c.get('career_velocity', {}).get('velocity_score')} ({c.get('career_velocity', {}).get('velocity_label')})")
        print(f"  Atomic Claims: {[cl.get('quantified_metric') for cl in c.get('atomic_claims', [])]}")
        print("-" * 60)

if __name__ == "__main__":
    asyncio.run(main())
