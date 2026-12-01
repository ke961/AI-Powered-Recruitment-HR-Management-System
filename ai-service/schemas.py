from typing import List, Optional
from pydantic import BaseModel


class AnalyzeRequest(BaseModel):
    applicationId: str
    jobTitle: str
    jobDescription: str
    jobSkills: Optional[str] = ""
    candidateSkills: Optional[str] = ""
    resumeUrl: Optional[str] = None
    resumeText: Optional[str] = None


class AnalyzeResponse(BaseModel):
    applicationId: str
    overallMatchScore: int
    skillsMatched: List[str]
    skillsMissing: List[str]
    experienceMatch: str
    strengths: List[str]
    redFlags: List[str]
    matchExplanation: str
