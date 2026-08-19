"""
The Gomti Grand — demo API.

FastAPI, no database. All state is in `data.STATE` and resets on restart, which
is exactly what a sales demo wants: the owner can change a rate in the admin
panel, refresh the public site, see it live, and nothing is left behind.

Run:  uvicorn main:app --reload --port 8000
Docs: http://localhost:8000/docs
"""

from __future__ import annotations

import random
import re
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Literal

from fastapi import Body, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr, Field, field_validator

import data as db

app = FastAPI(
    title="The Gomti Grand API",
    description="Demo API for the direct-booking site. In-memory only.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # demo only; lock to the real domain before go-live
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

PHONE_RE = re.compile(r"^(\+91[\s-]?)?[6-9]\d{9}$")


# ---------------------------------------------------------------- schemas ---
class AvailabilityQuery(BaseModel):
    check_in: date
    check_out: date
    guests: int = Field(2, ge=1, le=8)
    rooms: int = Field(1, ge=1, le=5)

    @field_validator("check_out")
    @classmethod
    def _after_check_in(cls, v: date, info):
        ci = info.data.get("check_in")
        if ci and v <= ci:
            raise ValueError("check_out must be after check_in")
        return v


class Guest(BaseModel):
    first_name: str = Field(min_length=1, max_length=60)
    last_name: str = Field(min_length=1, max_length=60)
    email: EmailStr
    phone: str
    company: str | None = Field(None, max_length=120)
    gst: str | None = Field(None, max_length=20)
    requests: str | None = Field(None, max_length=500)

    @field_validator("phone")
    @classmethod
    def _phone(cls, v: str) -> str:
        cleaned = v.replace(" ", "").replace("-", "")
        if not PHONE_RE.match(cleaned):
            raise ValueError("Enter a valid 10-digit Indian mobile number")
        return cleaned


class BookingRequest(BaseModel):
    room_id: str
    check_in: date
    check_out: date
    guests: int = Field(2, ge=1, le=8)
    rooms: int = Field(1, ge=1, le=5)
    package_id: str | None = None
    guest: Guest
    payment_mode: Literal["pay_at_hotel", "upi", "card"] = "pay_at_hotel"


class EnquiryRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    phone: str
    company: str | None = Field(None, max_length=120)
    event_type: str = Field(default="Conference", max_length=60)
    venue_id: str | None = None
    pax: int = Field(50, ge=1, le=1000)
    event_date: date | None = None
    message: str | None = Field(None, max_length=800)

    @field_validator("phone")
    @classmethod
    def _phone(cls, v: str) -> str:
        cleaned = v.replace(" ", "").replace("-", "")
        if not PHONE_RE.match(cleaned):
            raise ValueError("Enter a valid 10-digit Indian mobile number")
        return cleaned


class TrackEvent(BaseModel):
    kind: Literal["whatsapp", "call", "directions", "rate_check", "booking_start", "review_click"]
    page: str | None = None
    label: str | None = None


class RateUpdate(BaseModel):
    rate: int = Field(ge=500, le=100000)
    inventory: int | None = Field(None, ge=0, le=200)


# ------------------------------------------------------------- helpers ------
def _room(room_id: str) -> dict:
    for r in db.ROOMS:
        if r["id"] == room_id:
            return r
    raise HTTPException(404, f"Unknown room '{room_id}'")


def _nights(ci: date, co: date) -> int:
    return max(1, (co - ci).days)


def _quote(room: dict, ci: date, co: date, rooms: int = 1) -> dict:
    """Direct rate vs every OTA channel, with the savings spelled out."""
    nights = _nights(ci, co)
    direct = db.rate_for(room, ci, nights)
    channels = [
        {"name": c["name"], "rate": db.ota_rate_for(direct, c["markup"])}
        for c in db.OTA_CHANNELS
    ]
    # Compare against the channel guests actually have on their phone. Showing
    # the cheapest OTA instead would understate the saving and confuse anyone
    # who then opens Booking.com to check.
    primary = channels[0]
    highest = max(channels, key=lambda c: c["rate"])
    taxes = int(round(direct * nights * rooms * 0.12))
    return {
        "room_id": room["id"],
        "room_name": room["name"],
        "nights": nights,
        "rooms": rooms,
        "direct_rate": direct,
        "ota_channels": channels,
        "compare_channel": primary["name"],
        "compare_rate": primary["rate"],
        "highest_ota": highest,
        "saving_per_night": primary["rate"] - direct,
        "saving_total": (primary["rate"] - direct) * nights * rooms,
        "subtotal": direct * nights * rooms,
        "taxes": taxes,
        "total": direct * nights * rooms + taxes,
        "perks": db.DIRECT_PERKS,
    }


def _track(kind: str, page: str | None = None, label: str | None = None) -> None:
    db.STATE["events"].append(
        {"kind": kind, "page": page, "label": label, "at": datetime.now().isoformat(timespec="seconds")}
    )


def _seed_analytics() -> None:
    """Backfill 30 days of activity so the ROI dashboard has something to show."""
    rng = random.Random(7)
    kinds = ["whatsapp"] * 46 + ["call"] * 31 + ["directions"] * 18 + ["rate_check"] * 52 + ["booking_start"] * 24
    pages = ["/", "/rooms", "/packages", "/dining", "/meetings", "/book"]
    now = datetime.now()
    for kind in kinds:
        stamp = now - timedelta(days=rng.randint(0, 29), hours=rng.randint(0, 23), minutes=rng.randint(0, 59))
        db.STATE["events"].append(
            {"kind": kind, "page": rng.choice(pages), "label": "seed", "at": stamp.isoformat(timespec="seconds")}
        )
    db.STATE["events"].sort(key=lambda e: e["at"])


_seed_analytics()


# ------------------------------------------------------------- content ------
@app.get("/api/health", tags=["meta"])
def health():
    return {"ok": True, "service": "gomti-grand", "storage": "in-memory"}


@app.get("/api/hotel", tags=["content"])
def hotel():
    ci, co = db.default_dates()
    cheapest = min(db.ROOMS, key=lambda r: r["rate"])
    return {
        **db.HOTEL,
        "from_rate": cheapest["rate"],
        "default_check_in": ci.isoformat(),
        "default_check_out": co.isoformat(),
        "rating": db.REVIEWS["rating"],
        "review_count": db.REVIEWS["count"],
    }


@app.get("/api/rooms", tags=["content"])
def rooms(
    check_in: date | None = None,
    check_out: date | None = None,
    guests: int = Query(2, ge=1, le=8),
):
    ci, co = (check_in, check_out) if check_in and check_out else db.default_dates()
    if co <= ci:
        raise HTTPException(422, "check_out must be after check_in")
    out = []
    for r in db.ROOMS:
        q = _quote(r, ci, co)
        out.append({**r, "quote": q, "fits": r["occupancy"] >= guests})
    return {"check_in": ci, "check_out": co, "guests": guests, "nights": _nights(ci, co), "rooms": out}


@app.get("/api/rooms/{room_id}", tags=["content"])
def room_detail(room_id: str, check_in: date | None = None, check_out: date | None = None):
    r = _room(room_id)
    ci, co = (check_in, check_out) if check_in and check_out else db.default_dates()
    return {**r, "quote": _quote(r, ci, co)}


@app.post("/api/availability", tags=["booking"])
def availability(q: AvailabilityQuery):
    """Powers the sticky availability bar. Every result carries its own OTA comparison."""
    _track("rate_check", page="/", label=f"{q.check_in}->{q.check_out}")
    nights = _nights(q.check_in, q.check_out)
    results = []
    for r in db.ROOMS:
        if r["occupancy"] * q.rooms < q.guests:
            continue
        left = max(0, r["inventory"] - (hash(r["id"] + str(q.check_in)) % 9))
        results.append(
            {
                "room": {k: r[k] for k in ("id", "name", "short", "size_sqft", "occupancy", "beds", "view", "image", "image_alt", "amenities")},
                "quote": _quote(r, q.check_in, q.check_out, q.rooms),
                "rooms_left": left,
                "low_inventory": left <= 4,
            }
        )
    results.sort(key=lambda x: x["quote"]["direct_rate"])
    best = results[0]["quote"] if results else None
    return {
        "check_in": q.check_in,
        "check_out": q.check_out,
        "nights": nights,
        "guests": q.guests,
        "rooms": q.rooms,
        "results": results,
        "headline": best,
        "generated_at": datetime.now().isoformat(timespec="seconds"),
    }


@app.get("/api/rates/compare", tags=["booking"])
def compare(
    room_id: str | None = None,
    check_in: date | None = None,
    check_out: date | None = None,
):
    """The Best Rate Strip. Cheapest room by default so the strip always has a number."""
    ci, co = (check_in, check_out) if check_in and check_out else db.default_dates()
    room = _room(room_id) if room_id else min(db.ROOMS, key=lambda r: r["rate"])
    q = _quote(room, ci, co)
    return {
        **q,
        "check_in": ci,
        "check_out": co,
        "guarantee": "Best rate guaranteed. Find it cheaper elsewhere and we match it, minus 10%.",
        "commission_note": "OTAs charge us 18–30%. Booking direct moves that money to your bill instead.",
    }


@app.get("/api/packages", tags=["content"])
def packages():
    out = []
    for p in db.PACKAGES:
        worth = sum(i["value"] for i in p["includes"])
        out.append(
            {
                **p,
                "worth": worth,
                "saving": worth - p["price"],
                "saving_pct": round((worth - p["price"]) / worth * 100),
                "per_night": int(round(p["price"] / p["nights"] / 10.0) * 10),
            }
        )
    return {"packages": out}


@app.get("/api/dining", tags=["content"])
def dining():
    return {"outlets": db.DINING}


@app.get("/api/meetings", tags=["content"])
def meetings():
    return {"venues": db.VENUES, "av": db.AV_KIT, "packages": db.EVENT_PACKAGES}


@app.get("/api/reviews", tags=["content"])
def reviews():
    return db.REVIEWS


@app.get("/api/faqs", tags=["content"])
def faqs():
    return {"faqs": db.FAQS}


# ------------------------------------------------------------- actions ------
@app.post("/api/bookings", status_code=201, tags=["booking"])
def create_booking(req: BookingRequest):
    if req.check_out <= req.check_in:
        raise HTTPException(422, "check_out must be after check_in")
    room = _room(req.room_id)
    q = _quote(room, req.check_in, req.check_out, req.rooms)

    db.STATE["booking_seq"] += 1
    code = f"GG{db.STATE['booking_seq']}"
    record = {
        "code": code,
        "room_id": room["id"],
        "room_name": room["name"],
        "check_in": req.check_in.isoformat(),
        "check_out": req.check_out.isoformat(),
        "nights": q["nights"],
        "guests": req.guests,
        "rooms": req.rooms,
        "package_id": req.package_id,
        "guest": req.guest.model_dump(),
        "payment_mode": req.payment_mode,
        "total": q["total"],
        "saving_total": q["saving_total"],
        "status": "confirmed",
        "created_at": datetime.now().isoformat(timespec="seconds"),
    }
    db.STATE["bookings"].append(record)
    _track("booking_start", page="/book", label=code)

    guest_name = f"{req.guest.first_name} {req.guest.last_name}"
    wa_text = (
        f"Hi, my booking {code} at The Gomti Grand is confirmed — "
        f"{room['name']}, {req.check_in.strftime('%d %b')} to {req.check_out.strftime('%d %b')}."
    )
    return {
        "booking": record,
        "quote": q,
        "confirmation": {
            "code": code,
            "guest_name": guest_name,
            "message": f"Confirmed, {req.guest.first_name}. A copy is on its way to {req.guest.email} and WhatsApp.",
            "whatsapp_link": f"https://wa.me/{db.HOTEL['whatsapp']}?text={wa_text.replace(' ', '+')}",
            "cancellation": "Free cancellation until 18:00 on the day before arrival.",
        },
    }


@app.get("/api/bookings/{code}", tags=["booking"])
def get_booking(code: str):
    for b in db.STATE["bookings"]:
        if b["code"].upper() == code.upper():
            return b
    raise HTTPException(404, "No booking with that code")


@app.post("/api/enquiries", status_code=201, tags=["actions"])
def create_enquiry(req: EnquiryRequest):
    record = {
        **req.model_dump(mode="json"),
        "id": f"ENQ{1000 + len(db.STATE['enquiries']) + 1}",
        "status": "new",
        "created_at": datetime.now().isoformat(timespec="seconds"),
    }
    db.STATE["enquiries"].append(record)
    return {
        "enquiry": record,
        "message": f"Got it, {req.name.split()[0]}. Our events desk replies within 4 working hours — usually faster.",
        "callback_window": "07:00 – 23:00, all days",
    }


@app.post("/api/track", status_code=202, tags=["actions"])
def track(ev: TrackEvent):
    _track(ev.kind, ev.page, ev.label)
    return {"recorded": True}


# --------------------------------------------------------------- admin ------
@app.get("/api/admin/summary", tags=["admin"])
def admin_summary(days: int = Query(30, ge=1, le=90)):
    """The ROI screen. Owners renew when they can see what the site produced."""
    cutoff = datetime.now() - timedelta(days=days)
    recent = [e for e in db.STATE["events"] if datetime.fromisoformat(e["at"]) >= cutoff]

    def count(kind: str) -> int:
        return sum(1 for e in recent if e["kind"] == kind)

    bookings = db.STATE["bookings"]
    revenue = sum(b["total"] for b in bookings)
    saved_commission = int(revenue * 0.22)  # what an OTA would have taken

    by_day: dict[str, int] = {}
    for i in range(days - 1, -1, -1):
        by_day[(datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d")] = 0
    for e in recent:
        key = e["at"][:10]
        if key in by_day:
            by_day[key] += 1

    return {
        "window_days": days,
        "whatsapp_enquiries": count("whatsapp"),
        "calls": count("call"),
        "direction_taps": count("directions"),
        "rate_checks": count("rate_check"),
        "bookings": len(bookings),
        "enquiries": len(db.STATE["enquiries"]),
        "direct_revenue": revenue,
        "commission_saved": saved_commission,
        "conversion_pct": round(len(bookings) / max(1, count("rate_check")) * 100, 1),
        "timeseries": [{"date": k, "count": v} for k, v in by_day.items()],
        "recent_bookings": list(reversed(bookings))[:8],
        "recent_enquiries": list(reversed(db.STATE["enquiries"]))[:8],
    }


@app.patch("/api/admin/rooms/{room_id}", tags=["admin"])
def update_room(room_id: str, body: RateUpdate = Body(...)):
    """Owner changes a rate himself — no call to the agency. This sells the retainer."""
    room = _room(room_id)
    room["rate"] = body.rate
    if body.inventory is not None:
        room["inventory"] = body.inventory
    return {"updated": True, "room": room}


@app.post("/api/admin/reset", tags=["admin"])
def reset():
    db.STATE["bookings"].clear()
    db.STATE["enquiries"].clear()
    db.STATE["events"].clear()
    db.STATE["booking_seq"] = 4817
    _seed_analytics()
    return {"reset": True}


# ---------------------------------------------------------- static build ---
# If the frontend has been built (`npm run build`), serve it from here too, so
# a client demo runs on one port with no dev server and no CORS. Registered
# last: every /api route above already has priority.
_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"

if _DIST.is_dir():
    app.mount("/assets", StaticFiles(directory=_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def spa(full_path: str):
        """Client-side routing: every non-API path returns the app shell."""
        if full_path.startswith("api/"):
            raise HTTPException(404, "Unknown API route")
        candidate = _DIST / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(_DIST / "index.html")
