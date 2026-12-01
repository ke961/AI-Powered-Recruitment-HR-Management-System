from schemas import AnalyzeRequest, AnalyzeResponse
from extractor import extract_skills_from_text


def score_candidate(req: AnalyzeRequest) -> AnalyzeResponse:
    """
    Compare resume text or candidate skills against job requirements and compute
    an explainable score (0-100) with matched/missing skills and evidence notes.
    """
    job_skills_list = []
    if req.jobSkills:
        job_skills_list = [s.strip() for s in req.jobSkills.split(",") if s.strip()]

    implicit_job_skills = extract_skills_from_text(req.jobDescription)
    for s in implicit_job_skills:
        if not any(s.lower() == js.lower() for js in job_skills_list):
            job_skills_list.append(s)

    candidate_skills_list = []
    if req.candidateSkills:
        candidate_skills_list = [s.strip() for s in req.candidateSkills.split(",") if s.strip()]

    if req.resumeText:
        resume_skills = extract_skills_from_text(req.resumeText)
        for s in resume_skills:
            if not any(s.lower() == cs.lower() for cs in candidate_skills_list):
                candidate_skills_list.append(s)

    matched = []
    missing = []
    for js in job_skills_list:
        if any(
            js.lower() == cs.lower() or js.lower() in cs.lower() or cs.lower() in js.lower()
            for cs in candidate_skills_list
        ):
            matched.append(js)
        else:
            missing.append(js)

    total_reqs = max(len(job_skills_list), 1)
    match_ratio = len(matched) / total_reqs

    base_score = int(match_ratio * 70 + 20)
    if req.resumeText and req.jobTitle.lower() in req.resumeText.lower():
        base_score += 8

    final_score = min(max(base_score, 40), 98)

    strengths = []
    if len(matched) >= 3:
        strengths.append(f"Demonstrated core technical competencies in: {', '.join(matched[:4])}.")
    if match_ratio >= 0.75:
        strengths.append("High contextual overlap with stated role requirements.")
    if req.candidateSkills and "lead" in req.candidateSkills.lower():
        strengths.append("Leadership or senior responsibility keywords detected.")
    if not strengths:
        strengths.append("Basic requirements align with the vacancy.")

    red_flags = []
    if missing:
        red_flags.append(f"No direct evidence found for: {', '.join(missing[:3])}.")
    if final_score < 60:
        red_flags.append("Significant skill gap detected compared to job requirements.")

    experience_level = "HIGH" if final_score >= 80 else "MEDIUM" if final_score >= 60 else "LOW"

    explanation = (
        f"The candidate achieved an overall match rating of {final_score}% for the '{req.jobTitle}' vacancy. "
        f"They demonstrate verified competencies in {len(matched)} of {total_reqs} key skills ({', '.join(matched[:5]) or 'None'}). "
        f"{'Key gaps were noted in ' + ', '.join(missing[:3]) + '. ' if missing else 'All major prerequisites are satisfied. '}"
        f"Human recruiter review is recommended before interview scheduling."
    )

    return AnalyzeResponse(
        applicationId=req.applicationId,
        overallMatchScore=final_score,
        skillsMatched=matched,
        skillsMissing=missing,
        experienceMatch=experience_level,
        strengths=strengths,
        redFlags=red_flags,
        matchExplanation=explanation,
    )
