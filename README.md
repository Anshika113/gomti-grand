# The Gomti Grand

Direct booking website for The Gomti Grand — a 4-star business hotel in Gomti Nagar, Lucknow.
**Live Demo:** https://gomti-grand.pages.dev
## Tech Stack

- **Frontend:** React 18, React Router, Vite
- **Backend:** FastAPI (Python) — in-memory demo API
- **Deployment:** Cloudflare Pages (frontend only)

## Getting Started

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Opens at `http://localhost:5173`

### Backend (optional, for local development)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Cloudflare Pages Deployment

**Build settings:**
- Build command: `cd frontend && npm install && npm run build`
- Build output directory: `frontend/dist`

## Features

- Direct rate comparison vs OTAs (Booking.com, MakeMyTrip, etc.)
- Room browsing with 3D flip cards
- Package bundles with value breakdown
- Meeting & event venue booking
- Multi-step booking flow with live price summary
- Guest reviews section
- Owner admin dashboard
- Mobile-responsive with bottom action bar
- WhatsApp integration
- Click-to-call everywhere
- Google Maps embed
- Schema.org structured data (Hotel, FAQPage, etc.)
- Accessibility: skip link, focus-visible, aria labels
- Respects prefers-reduced-motion

## Design & Developed by

**Anshika**
