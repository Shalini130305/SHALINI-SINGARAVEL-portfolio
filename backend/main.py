"""Contact API for the portfolio. Receives form submissions and emails them.

Configuration comes from environment variables (never hard-code passwords):
  SMTP_HOST        e.g. smtp.gmail.com
  SMTP_PORT        e.g. 587 (STARTTLS)
  SMTP_USER        sending mailbox, e.g. ss4128@srmist.edu.in or a Gmail account
  SMTP_PASSWORD    app password for that mailbox
  CONTACT_RECIPIENT  where messages go (default ss4128@srmist.edu.in)
  ALLOWED_ORIGINS  comma-separated sites allowed to call the API
"""
import os
import smtplib
from email.message import EmailMessage

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field

SMTP_HOST = os.environ.get("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.environ.get("SMTP_PORT", "587"))
SMTP_USER = os.environ.get("SMTP_USER", "")
SMTP_PASSWORD = os.environ.get("SMTP_PASSWORD", "")
RECIPIENT = os.environ.get("CONTACT_RECIPIENT", "ss4128@srmist.edu.in")
ALLOWED_ORIGINS = [
    o.strip() for o in os.environ.get(
        "ALLOWED_ORIGINS", "https://shalini130305.github.io"
    ).split(",") if o.strip()
]

app = FastAPI(title="Portfolio contact API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["POST"],
    allow_headers=["Content-Type", "Accept"],
)


class ContactMessage(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(min_length=3, max_length=150)
    message: str = Field(min_length=1, max_length=5000)
    website: str = Field(default="", max_length=200)  # honeypot: bots fill it, humans don't


@app.get("/api/health")
def health():
    return {"ok": True}


@app.post("/api/contact")
def contact(msg: ContactMessage):
    # Honeypot triggered: pretend success so bots learn nothing.
    if msg.website.strip():
        return {"success": True}

    if not (SMTP_USER and SMTP_PASSWORD):
        raise HTTPException(status_code=500, detail="Mail server is not configured")

    # Strip newlines from the header-facing fields to prevent header injection.
    subject = " ".join(msg.subject.split())
    email = EmailMessage()
    email["Subject"] = f"[Portfolio] {subject}"
    email["From"] = SMTP_USER
    email["To"] = RECIPIENT
    email["Reply-To"] = str(msg.email)
    email.set_content(
        f"Name: {msg.name}\nEmail: {msg.email}\n\n{msg.message}\n"
    )

    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as smtp:
            smtp.starttls()
            smtp.login(SMTP_USER, SMTP_PASSWORD)
            smtp.send_message(email)
    except smtplib.SMTPException:
        raise HTTPException(status_code=502, detail="Could not send the message right now")

    return {"success": True}
