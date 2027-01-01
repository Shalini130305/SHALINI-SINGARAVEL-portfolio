# Contact API

FastAPI service that emails contact-form submissions.

## Run locally

    cd backend
    pip install -r requirements.txt
    export SMTP_USER=ss4128@srmist.edu.in SMTP_PASSWORD='your-app-password'
    uvicorn main:app --reload --port 8000

Test: `curl -X POST localhost:8000/api/contact -H 'Content-Type: application/json' -d '{"name":"Test","email":"a@b.com","subject":"Hi","message":"Hello"}'`

## Deploy

Deploy this folder to Render, Railway or a similar host. Set the environment variables
`SMTP_USER`, `SMTP_PASSWORD` (an app password, not your normal password), and optionally
`SMTP_HOST`, `SMTP_PORT`, `CONTACT_RECIPIENT`, `ALLOWED_ORIGINS`. Start command:
`uvicorn main:app --host 0.0.0.0 --port $PORT`.

Then set the site's form attribute in `index.html`:
`<form id="contact-form" data-api="https://YOUR-BACKEND-URL/api/contact" ...>`
If the API is unreachable, the form falls back to opening the visitor's email app.
