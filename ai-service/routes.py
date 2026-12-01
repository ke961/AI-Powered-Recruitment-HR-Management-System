from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import HTMLResponse, Response

from extractor import (
    extract_skills_from_text,
    extract_text_from_bytes,
    extract_years_experience,
)
from schemas import AnalyzeRequest, AnalyzeResponse
from scorer import score_candidate
from templates import ROOT_STATUS_HTML

router = APIRouter()


@router.get("/", response_class=HTMLResponse)
def root():
    return ROOT_STATUS_HTML


@router.get("/favicon.ico", include_in_schema=False)
def favicon():
    return Response(status_code=204)


@router.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "HireFlow AI Resume Screening Microservice",
        "version": "1.0.0",
    }


@router.post("/extract-text")
async def extract_text(file: UploadFile = File(...)):
    """Upload a resume file and extract raw text and identified skills."""
    content = await file.read()
    filename = file.filename or "resume.pdf"
    raw_text = extract_text_from_bytes(content, filename)
    if not raw_text:
        raise HTTPException(
            status_code=400, detail="Could not extract text from uploaded document"
        )

    skills = extract_skills_from_text(raw_text)
    years = extract_years_experience(raw_text)

    return {
        "filename": filename,
        "characterCount": len(raw_text),
        "extractedSkills": skills,
        "detectedExperienceYears": years,
        "preview": raw_text[:500],
    }


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze(req: AnalyzeRequest):
    """Evaluate candidate compatibility against job requisitions with explainable evidence."""
    return score_candidate(req)
