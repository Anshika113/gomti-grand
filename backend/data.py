"""
In-memory content + demo state for The Gomti Grand.

No database by design — this is a client-facing demo. Every mutation lives in a
module-level dict so the admin panel can change rates live during a sales pitch
and the change shows up on the public site instantly. Restart = clean slate.

IMAGES: all photography below is stock (Unsplash CDN). Before go-live these get
replaced with the property's own shoot — guests recognise stock photos and it
costs trust. Swap the `image` values only; nothing else depends on them.
"""

from datetime import date, timedelta

# --------------------------------------------------------------------------
# NAP — must match the Google Business Profile letter for letter.
# --------------------------------------------------------------------------
HOTEL = {
    "name": "The Gomti Grand",
    "legal_name": "Gomti Grand Hospitality Pvt. Ltd.",
    "tagline": "Book direct. Pay less. Every time.",
    "star_rating": 4,
    "address": {
        "street": "14, Vipul Khand, Gomti Nagar",
        "locality": "Lucknow",
        "region": "Uttar Pradesh",
        "postal_code": "226010",
        "country": "IN",
        "full": "14, Vipul Khand, Gomti Nagar, Lucknow, Uttar Pradesh 226010",
    },
    "phone": "+91 522 400 1200",
    "phone_dial": "+915224001200",
    "mobile": "+91 91510 01200",
    "whatsapp": "919151001200",
    "email": "reservations@gomtigrand.com",
    "geo": {"lat": 26.8556, "lng": 81.0056},
    "price_range": "₹₹",
    "check_in_time": "14:00",
    "check_out_time": "12:00",
    "front_desk_hours": "24 hours",
    "reservations_hours": "07:00 – 23:00, all days",
    "rooms_total": 118,
    "founded": 2014,
    "map_embed": (
        "https://www.google.com/maps?q=Gomti+Nagar,+Lucknow,+Uttar+Pradesh+226010&output=embed"
    ),
    "map_directions": "https://www.google.com/maps/dir/?api=1&destination=Gomti+Nagar+Lucknow+226010",
    "distances": [
        {"place": "Chaudhary Charan Singh Intl. Airport (LKO)", "km": 14.2, "drive": "32 min"},
        {"place": "Lucknow Charbagh Railway Station", "km": 11.6, "drive": "28 min"},
        {"place": "Hazratganj business district", "km": 7.4, "drive": "19 min"},
        {"place": "Ekana Cricket Stadium", "km": 5.1, "drive": "13 min"},
        {"place": "Lulu Mall / Sushant Golf City", "km": 6.8, "drive": "16 min"},
        {"place": "HCL / TCS IT campus, Vibhuti Khand", "km": 2.3, "drive": "7 min"},
    ],
    "payments": ["UPI", "PhonePe", "Google Pay", "Paytm", "Visa", "Mastercard", "RuPay", "Amex"],
    "languages": ["Hindi", "English", "Awadhi"],
}

# --------------------------------------------------------------------------
# Rooms. `rate` is the direct rate; OTA rate is derived (see pricing below).
# --------------------------------------------------------------------------
ROOMS = [
    {
        "id": "superior-queen",
        "name": "Superior Queen",
        "short": "Quiet courtyard-facing room for the one-night trip.",
        "size_sqft": 240,
        "occupancy": 2,
        "beds": "1 queen",
        "view": "Courtyard",
        "rate": 4200,
        "inventory": 46,
        "amenities": ["40 Mbps Wi-Fi", "Work desk + 2 power points", "Rain shower", "Blackout curtains"],
        "all_amenities": [
            "40 Mbps dedicated Wi-Fi", "Work desk with task light", "Rain shower",
            "Blackout curtains", "43\" smart TV", "Tea/coffee maker", "Mini fridge",
            "In-room safe", "Daily housekeeping", "Iron on request",
        ],
        "image": "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=70",
        "image_alt": "Superior Queen room with queen bed and work desk",
    },
    {
        "id": "executive-king",
        "name": "Executive King",
        "short": "The default for a two-night work trip. Lounge access included.",
        "size_sqft": 310,
        "occupancy": 2,
        "beds": "1 king",
        "view": "City",
        "rate": 5400,
        "inventory": 38,
        "amenities": ["Executive lounge access", "100 Mbps Wi-Fi", "Espresso machine", "Free pressing (2 pcs)"],
        "all_amenities": [
            "Executive lounge access (breakfast + evening canapés)", "100 Mbps dedicated Wi-Fi",
            "Nespresso machine", "Free pressing, 2 pieces daily", "Ergonomic work chair",
            "50\" smart TV", "Rain shower + bathtub", "Mini bar", "In-room safe",
            "Late checkout to 14:00 subject to availability",
        ],
        "image": "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=70",
        "image_alt": "Executive King room with city view and lounge chair",
    },
    {
        "id": "gomti-club",
        "name": "Gomti Club Room",
        "short": "Corner room, river-side light, sofa bed for a third guest.",
        "size_sqft": 360,
        "occupancy": 3,
        "beds": "1 king + sofa bed",
        "view": "Gomti riverfront",
        "rate": 6800,
        "inventory": 24,
        "amenities": ["Club lounge, all day", "Airport pickup included", "Sofa bed", "Free minibar refill"],
        "all_amenities": [
            "Club lounge access all day", "One-way airport pickup included",
            "Sofa bed for third guest", "Complimentary minibar, refilled daily",
            "100 Mbps dedicated Wi-Fi", "55\" smart TV", "Walk-in shower + soaking tub",
            "Butler on call", "Pressing, 4 pieces daily", "Guaranteed 14:00 checkout",
        ],
        "image": "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=70",
        "image_alt": "Gomti Club corner room with riverfront windows",
    },
    {
        "id": "riverfront-suite",
        "name": "Riverfront Suite",
        "short": "Separate living room. Doubles as a 6-seat meeting space.",
        "size_sqft": 620,
        "occupancy": 4,
        "beds": "1 king + living room",
        "view": "Gomti riverfront",
        "rate": 9900,
        "inventory": 10,
        "amenities": ["Separate living room", "6-seat meeting table", "Airport transfers both ways", "Butler service"],
        "all_amenities": [
            "Separate living room with 6-seat meeting table", "Airport transfers both ways",
            "Dedicated butler", "Club lounge access for 4", "Complimentary laundry, 6 pieces daily",
            "Two 55\" smart TVs", "Soaking tub with river view", "Bose sound system",
            "Guaranteed 16:00 checkout", "Welcome Awadhi high tea",
        ],
        "image": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=70",
        "image_alt": "Riverfront Suite living room with river-facing windows",
    },
]

# --------------------------------------------------------------------------
# Packages — value math is spelled out, that is the whole point.
# --------------------------------------------------------------------------
_TODAY = date(2026, 8, 17)

PACKAGES = [
    {
        "id": "corporate-stay",
        "name": "Corporate Stay",
        "for_whom": "Mon–Thu, single occupancy, GST invoice on checkout",
        "nights": 1,
        "room_id": "executive-king",
        "includes": [
            {"item": "Executive King room, 1 night", "value": 5400},
            {"item": "Buffet breakfast", "value": 750},
            {"item": "Airport pickup", "value": 900},
            {"item": "Late checkout to 16:00", "value": 1200},
            {"item": "Laundry, 3 pieces", "value": 450},
        ],
        "price": 5900,
        "urgency": None,
        "badge": "Most booked by corporates",
        "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=70",
        "image_alt": "Business traveller working at a hotel desk",
    },
    {
        "id": "weekend-escape",
        "name": "Weekend Escape",
        "for_whom": "Fri–Sun, 2 adults, kids under 8 free",
        "nights": 2,
        "room_id": "gomti-club",
        "includes": [
            {"item": "Gomti Club Room, 2 nights", "value": 13600},
            {"item": "Breakfast for 2, both days", "value": 3000},
            {"item": "One Awadhi dinner for 2 at Chowk", "value": 2400},
            {"item": "Spa credit", "value": 1500},
            {"item": "Guaranteed 14:00 checkout", "value": 1200},
        ],
        "price": 15900,
        "urgency": "Available through 30 Sep 2026",
        "badge": None,
        "image": "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1000&q=70",
        "image_alt": "Weekend couple stay, hotel pool at dusk",
    },
    {
        "id": "extended-stay",
        "name": "Extended Stay",
        "for_whom": "7+ nights, project teams and relocations",
        "nights": 7,
        "room_id": "executive-king",
        "includes": [
            {"item": "Executive King, 7 nights", "value": 37800},
            {"item": "Breakfast, all 7 days", "value": 5250},
            {"item": "Laundry, 5 pieces daily", "value": 5250},
            {"item": "Airport transfers, both ways", "value": 1800},
            {"item": "Weekly deep clean + linen change", "value": 1400},
        ],
        "price": 38500,
        "urgency": None,
        "badge": "Best per-night rate",
        "image": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=70",
        "image_alt": "Long stay apartment-style hotel room",
    },
]

# --------------------------------------------------------------------------
# Dining — 2 outlets, timings, one photo each.
# --------------------------------------------------------------------------
DINING = [
    {
        "id": "chowk",
        "name": "Chowk",
        "cuisine": "Awadhi & North Indian",
        "seats": 84,
        "dress": "Smart casual",
        "summary": "Slow-cooked Awadhi from a copper-lined kitchen. Galouti, nihari, dum biryani, and a vegetarian dum menu that gets the same 6-hour treatment.",
        "hours": [
            {"label": "Lunch", "time": "12:30 – 15:30"},
            {"label": "Dinner", "time": "19:00 – 23:30"},
        ],
        "avg_cost": "₹1,600 for two",
        "signatures": ["Galouti kebab", "Kakori seekh", "Dum ki biryani", "Subz nihari", "Shahi tukda"],
        "image": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=70",
        "image_alt": "Chowk restaurant interior with warm lighting",
    },
    {
        "id": "the-ledger",
        "name": "The Ledger",
        "cuisine": "All-day café & bar",
        "seats": 62,
        "dress": "Come as you are",
        "summary": "Breakfast from 06:30 for the early flight. Power plugs at every table, meeting-friendly acoustics, and a bar that stays open till the last check-in lands.",
        "hours": [
            {"label": "All day", "time": "06:30 – 23:00"},
            {"label": "Bar", "time": "17:00 – 00:30"},
        ],
        "avg_cost": "₹1,100 for two",
        "signatures": ["Breakfast buffet", "Lucknowi filter coffee", "Club sandwich", "Small-plates menu"],
        "image": "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=70",
        "image_alt": "The Ledger all-day cafe with power outlets at every table",
    },
]

# --------------------------------------------------------------------------
# Meetings & events.
# --------------------------------------------------------------------------
VENUES = [
    {
        "id": "awadh-ballroom",
        "name": "Awadh Ballroom",
        "area_sqft": 4200,
        "ceiling_ft": 18,
        "pillarless": True,
        "capacity": {"theatre": 350, "classroom": 180, "u_shape": 70, "round": 240, "reception": 400},
        "day_rate": 85000,
        "note": "Divisible into 2 halls. Separate banquet entrance and pre-function foyer.",
        "image": "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=70",
        "image_alt": "Awadh Ballroom set up for a conference",
    },
    {
        "id": "chikan-hall",
        "name": "Chikan Hall",
        "area_sqft": 1800,
        "ceiling_ft": 12,
        "pillarless": True,
        "capacity": {"theatre": 150, "classroom": 80, "u_shape": 45, "round": 100, "reception": 160},
        "day_rate": 42000,
        "note": "Natural light on two sides. Blackout blinds for projection.",
        "image": "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=70",
        "image_alt": "Chikan Hall with natural light and classroom seating",
    },
    {
        "id": "rumi-boardroom",
        "name": "Rumi Boardroom",
        "area_sqft": 640,
        "ceiling_ft": 10,
        "pillarless": True,
        "capacity": {"theatre": 40, "classroom": 24, "u_shape": 18, "round": 24, "reception": 45},
        "day_rate": 18000,
        "note": "Permanent 14-seat table, 75\" display, Logitech Rally cam.",
        "image": "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=70",
        "image_alt": "Rumi Boardroom with 14-seat table and video conferencing",
    },
    {
        "id": "gomti-terrace",
        "name": "Gomti Terrace",
        "area_sqft": 2400,
        "ceiling_ft": None,
        "pillarless": True,
        "capacity": {"theatre": 200, "classroom": 0, "u_shape": 0, "round": 140, "reception": 260},
        "day_rate": 55000,
        "note": "Open-air, river-facing. Monsoon cover available on 24 hours notice.",
        "image": "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=70",
        "image_alt": "Open-air terrace venue set for an evening reception",
    },
]

AV_KIT = [
    {"item": "Laser projector, 7000 lumens + 16 ft screen", "included": True},
    {"item": "Line-array PA, 4 wireless mics", "included": True},
    {"item": "Podium with gooseneck mic", "included": True},
    {"item": "Stage 24 x 12 ft, skirted", "included": True},
    {"item": "100 Mbps dedicated event Wi-Fi (separate VLAN)", "included": True},
    {"item": "LED wall, 12 x 8 ft", "included": False, "add_on": 35000},
    {"item": "Hybrid streaming crew (2 cam + switcher)", "included": False, "add_on": 28000},
    {"item": "Simultaneous translation booth", "included": False, "add_on": 22000},
]

EVENT_PACKAGES = [
    {"name": "Half-day conference", "per_person": 1450, "includes": "Hall + AV + 1 tea break + working lunch"},
    {"name": "Full-day conference", "per_person": 2100, "includes": "Hall + AV + 2 tea breaks + buffet lunch"},
    {"name": "Residential offsite", "per_person": 5400, "includes": "Room + all meals + hall + AV, per night"},
]

# --------------------------------------------------------------------------
# Reviews — recency matters more than count, so these are all recent.
# --------------------------------------------------------------------------
REVIEWS = {
    "source": "Google",
    "rating": 4.6,
    "count": 1284,
    "new_last_30_days": 41,
    "profile_url": "https://www.google.com/maps/search/?api=1&query=The+Gomti+Grand+Lucknow",
    "breakdown": {"5": 812, "4": 341, "3": 89, "2": 27, "1": 15},
    "items": [
        {
            "author": "Rohit Malhotra", "rating": 5, "date": "2026-08-11", "trip": "Business",
            "text": "Booked direct after seeing the rate comparison — ₹490 cheaper than Booking.com and breakfast was free on top. Checked in at 11pm, room was ready, invoice with GST came on email before I reached the room.",
        },
        {
            "author": "Sneha Agarwal", "rating": 5, "date": "2026-08-04", "trip": "Weekend",
            "text": "Club room ka riverfront view genuinely acha hai. Staff Hindi mein comfortable hain, which mattered for my parents. Dinner at Chowk — galouti was the best I have had outside old Lucknow.",
        },
        {
            "author": "Deepak Nair", "rating": 4, "date": "2026-07-29", "trip": "Business",
            "text": "Wi-Fi held up through a 3-hour Teams call from the room, which is the only benchmark I care about. Breakfast crowded at 8am, go at 7.",
        },
        {
            "author": "Farhan Qureshi", "rating": 5, "date": "2026-07-22", "trip": "Conference",
            "text": "We ran a 220-pax dealer meet in Awadh Ballroom. AV team was set up the night before, no surprises on the day. Separate banquet entrance meant our guests never mixed with hotel check-ins.",
        },
        {
            "author": "Ananya Verma", "rating": 5, "date": "2026-07-15", "trip": "Family",
            "text": "Airport pickup was included in the club rate — driver was waiting with a name board. Small thing, but after a delayed flight it mattered.",
        },
        {
            "author": "Vikram Sethi", "rating": 4, "date": "2026-07-08", "trip": "Extended stay",
            "text": "Stayed 11 nights on a project. Extended stay package worked out to about ₹5,500 a night all-in with laundry. Housekeeping is consistent.",
        },
    ],
}

FAQS = [
    {"q": "Is the direct rate really lower than Booking.com?", "a": "Yes, and it is contractual. We publish both rates side by side on this page. If you find a lower public rate for the same room and dates anywhere online, we match it and take another 10% off."},
    {"q": "Do I need to create an account to book?", "a": "No. Guest checkout, three steps, no password. You get a confirmation code on email and WhatsApp."},
    {"q": "What is the cancellation policy?", "a": "Free cancellation until 18:00 on the day before arrival. After that, one night is charged. Refunds land back on the source account in 5–7 working days."},
    {"q": "Can I pay by UPI?", "a": "Yes — UPI, PhonePe, Google Pay, Paytm, all major cards, and net banking. Corporates can also book on a credit account with a PO."},
    {"q": "Is there airport pickup?", "a": "Included with Gomti Club rooms, Riverfront Suites, and the Corporate Stay package. Otherwise ₹900 one way for a sedan."},
    {"q": "Do you hold rooms for corporate booking desks?", "a": "Yes. Send your annual volume estimate to reservations@gomtigrand.com and we will issue a negotiated rate letter within 48 hours."},
]

# --------------------------------------------------------------------------
# Pricing engine (demo). Direct rate flexes with weekday/season; OTA rate is
# our rate plus the commission an OTA would load on top.
# --------------------------------------------------------------------------
OTA_CHANNELS = [
    {"name": "Booking.com", "markup": 0.117},
    {"name": "MakeMyTrip", "markup": 0.104},
    {"name": "Agoda", "markup": 0.128},
]

DIRECT_PERKS = [
    "Free buffet breakfast",
    "Free cancellation till 6 PM previous day",
    "No prepayment — pay at the hotel",
    "Guaranteed room-type allocation",
]


def _weekend(d: date) -> bool:
    return d.weekday() in (4, 5)  # Fri, Sat


def rate_for(room: dict, check_in: date, nights: int = 1) -> int:
    """Per-night rate for a stay. Weekend +8%, 7+ nights -12%, Oct-Feb +6%."""
    base = float(room["rate"])
    if _weekend(check_in):
        base *= 1.08
    if check_in.month in (10, 11, 12, 1, 2):
        base *= 1.06
    if nights >= 7:
        base *= 0.88
    elif nights >= 3:
        base *= 0.95
    return int(round(base / 10.0) * 10)


def ota_rate_for(direct: int, markup: float) -> int:
    return int(round(direct * (1 + markup) / 10.0) * 10)


def default_dates() -> tuple[date, date]:
    """Prefill the availability bar with a realistic near-term stay."""
    ci = date.today() + timedelta(days=6)
    return ci, ci + timedelta(days=1)


# --------------------------------------------------------------------------
# Mutable demo state — the admin panel writes here.
# --------------------------------------------------------------------------
STATE = {
    "bookings": [],
    "enquiries": [],
    "events": [],          # WhatsApp taps, calls, rate-checks — feeds the ROI dashboard
    "booking_seq": 4817,
}
