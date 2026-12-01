import io
import re
from typing import List, Optional
import pypdf
import docx

# Common Technical Skills Taxonomy for Extraction
KNOWN_SKILLS = [
    "Python", "TypeScript", "JavaScript", "React", "Next.js", "NestJS", "Node.js",
    "PostgreSQL", "MySQL", "MongoDB", "Redis", "Docker", "Kubernetes", "AWS",
    "GCP", "Azure", "GraphQL", "REST", "FastAPI", "Django", "Flask", "PyTorch",
    "TensorFlow", "Scikit-Learn", "Git", "CI/CD", "Tailwind CSS", "Linux",
    "Microservices", "Java", "Spring Boot", "C++", "C#", ".NET", "Go", "Rust",
    "Figma", "UI/UX", "System Architecture", "Elasticsearch", "Kafka",
]


def extract_skills_from_text(text: str) -> List[str]:
    """Extract known technical skills using case-insensitive word boundary matching."""
    matched: List[str] = []
    text_lower = text.lower()
    for skill in KNOWN_SKILLS:
        pattern = r'\b' + re.escape(skill.lower()) + r'\b'
        if re.search(pattern, text_lower):
            matched.append(skill)
    return matched


def extract_years_experience(text: str) -> Optional[int]:
    """Find mentions like '5+ years' or '3 years experience'."""
    pattern = r'(\d+)\+?\s*(?:years|yrs)\b'
    matches = re.findall(pattern, text.lower())
    if matches:
        valid = [int(m) for m in matches if int(m) <= 40]
        return max(valid) if valid else None
    return None


def extract_text_from_bytes(file_bytes: bytes, filename: str) -> str:
    """Extract plain text from PDF or DOCX file bytes."""
    filename_lower = filename.lower()
    extracted = ""

    if filename_lower.endswith(".pdf"):
        reader = pypdf.PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            t = page.extract_text()
            if t:
                extracted += t + "\n"
    elif filename_lower.endswith((".docx", ".doc")):
        doc = docx.Document(io.BytesIO(file_bytes))
        for p in doc.paragraphs:
            if p.text:
                extracted += p.text + "\n"

    return extracted.strip()
