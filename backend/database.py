import os
import json
from datetime import datetime

DB_FILE = os.path.join(os.path.dirname(__file__), 'mock_db.json')

DEFAULT_DB = {
    "users": {
        "user_1": {
            "uid": "user_1",
            "name": "Aarav Sharma",
            "email": "aarav@geu.edu",
            "password": "password123",
            "phone": "9876543210",
            "gender": "Male",
            "college": "Graphic Era University",
            "course": "B.Tech CSE",
            "year": "3rd Year",
            "verification_status": "verified",
            "verified_by": ["system_admin"],
            "bio": "Coding enthusiast, non-smoker, loves weekend football."
        },
        "user_2": {
            "uid": "user_2",
            "name": "Priya Patel",
            "email": "priya@geu.edu",
            "password": "password123",
            "phone": "8765432109",
            "gender": "Female",
            "college": "Graphic Era University",
            "course": "BCA",
            "year": "2nd Year",
            "verification_status": "verified",
            "verified_by": ["system_admin"],
            "bio": "Studious, morning person, clean freak."
        },
        "user_3": {
            "uid": "user_3",
            "name": "Rohan Gupta",
            "email": "rohan@geu.edu",
            "password": "password123",
            "phone": "7654321098",
            "gender": "Male",
            "college": "Graphic Era University",
            "course": "B.Tech ME",
            "year": "4th Year",
            "verification_status": "verified",
            "verified_by": ["system_admin"],
            "bio": "Music lover, guitarist, night owl."
        },
        "user_4": {
            "uid": "user_4",
            "name": "Ananya Sen",
            "email": "ananya@geu.edu",
            "password": "password123",
            "phone": "6543210987",
            "gender": "Female",
            "college": "Graphic Era University",
            "course": "B.Sc Biotech",
            "year": "1st Year",
            "verification_status": "unverified",
            "verified_by": [],
            "bio": "New to the city! Looking for neat roommates."
        }
    },
    "verification_requests": [
        {
            "request_id": "req_1",
            "target_uid": "user_4",
            "approvers": [],
            "status": "pending",
            "created_at": "2026-05-26T12:00:00"
        }
    ],
    "travel_posts": [
        {
            "post_id": "travel_1",
            "author_id": "user_1",
            "pickup_area": "Prem Nagar",
            "destination": "Graphic Era Campus",
            "time": "08:30 AM",
            "available_seats": 2,
            "vehicle_type": "Two-wheeler (Activa)",
            "created_at": "2026-05-26T10:00:00"
        },
        {
            "post_id": "travel_2",
            "author_id": "user_3",
            "pickup_area": "Rajpur Road",
            "destination": "Graphic Era Campus",
            "time": "09:00 AM",
            "available_seats": 3,
            "vehicle_type": "Car (Swift)",
            "created_at": "2026-05-26T11:00:00"
        }
    ],
    "roommate_posts": [
        {
            "post_id": "roommate_1",
            "author_id": "user_4",
            "budget": 5000,
            "area_preference": "Prem Nagar",
            "gender_preference": "Female",
            "move_in_date": "2026-07-01",
            "lifestyle_preference": "Vegetarian, Studious, Clean",
            "created_at": "2026-05-26T09:30:00"
        },
        {
            "post_id": "roommate_2",
            "author_id": "user_1",
            "budget": 6000,
            "area_preference": "Subhash Nagar",
            "gender_preference": "Male",
            "move_in_date": "2026-06-15",
            "lifestyle_preference": "Friendly, Non-smoker",
            "created_at": "2026-05-26T08:00:00"
        }
    ],
    "pg_listings": [
        {
            "pg_id": "pg_1",
            "name": "Stanza Living - Dublin House",
            "approx_rent": "8,500 - 12,000",
            "distance_from_college": "800m",
            "photos": [
                "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80",
                "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=600&q=80"
            ],
            "food_availability": "3 Meals Included",
            "wifi": "High-speed 100Mbps",
            "laundry": "Washing Machines & Press",
            "contact_number": "+91 9999988888",
            "last_verified_date": "2026-05-25",
            "outdated_reports": 0,
            "reviews": [
                {"student_name": "Rohan Gupta", "rating": 4, "comment": "Food is decent, WiFi is very fast. Laundry service is on time."},
                {"student_name": "Aarav Sharma", "rating": 5, "comment": "Best stay option for Graphic Era seniors. Power backup is reliable."}
            ]
        },
        {
            "pg_id": "pg_2",
            "name": "Shanti PG & Hostel for Girls",
            "approx_rent": "6,000 - 7,500",
            "distance_from_college": "1.2km",
            "photos": [
                "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80"
            ],
            "food_availability": "Breakfast & Dinner Included",
            "wifi": "Standard WiFi",
            "laundry": "Self-service washing area",
            "contact_number": "+91 8888877777",
            "last_verified_date": "2026-05-20",
            "outdated_reports": 0,
            "reviews": [
                {"student_name": "Priya Patel", "rating": 3.5, "comment": "Good environment. Wardens are cooperative, but food is average."}
            ]
        }
    ],
    "conversations": {},
    "messages": [],
    "groups": {
        "group_1": {
            "group_id": "group_1",
            "name": "B.Tech CSE Seniors 💻",
            "description": "Graphic Era CSE department students general sync group.",
            "type": "course",
            "created_by": "user_1",
            "members": ["user_1", "user_2", "user_3"],
            "created_at": "2026-05-26T08:00:00"
        },
        "group_2": {
            "group_id": "group_2",
            "name": "Prem Nagar Hostellers 🏠",
            "description": "Discuss food, wifi, landlords, and flat rent sharing.",
            "type": "hostel",
            "created_by": "user_2",
            "members": ["user_2", "user_4"],
            "created_at": "2026-05-26T09:00:00"
        }
    },
    "group_messages": [
        {
            "message_id": "gmsg_1",
            "group_id": "group_1",
            "sender_id": "user_3",
            "text": "Hey guys, when are the CSE end term exams starting?",
            "timestamp": "2026-05-26T10:15:00"
        },
        {
            "message_id": "gmsg_2",
            "group_id": "group_1",
            "sender_id": "user_1",
            "text": "From June 15th as per the portal updates.",
            "timestamp": "2026-05-26T10:20:00"
        }
    ]
}

def load_db():
    if not os.path.exists(DB_FILE):
        with open(DB_FILE, 'w') as f:
            json.dump(DEFAULT_DB, f, indent=4)
        return DEFAULT_DB
    try:
        with open(DB_FILE, 'r') as f:
            data = json.load(f)
            for key, val in DEFAULT_DB.items():
                if key not in data:
                    data[key] = val
            return data
    except Exception:
        return DEFAULT_DB

def save_db(db):
    with open(DB_FILE, 'w') as f:
        json.dump(db, f, indent=4)

# Helper functions for db mutations
def get_users():
    return load_db().get("users", {})

def save_user(user_data):
    db = load_db()
    uid = user_data.get("uid")
    db["users"][uid] = user_data
    save_db(db)
    return user_data

def get_verification_requests():
    return load_db().get("verification_requests", [])

def save_verification_requests(reqs):
    db = load_db()
    db["verification_requests"] = reqs
    save_db(db)

def get_travel_posts():
    return load_db().get("travel_posts", [])

def save_travel_post(post):
    db = load_db()
    db["travel_posts"].insert(0, post)
    save_db(db)
    return post

def get_roommate_posts():
    return load_db().get("roommate_posts", [])

def save_roommate_post(post):
    db = load_db()
    db["roommate_posts"].insert(0, post)
    save_db(db)
    return post

def get_pg_listings():
    return load_db().get("pg_listings", [])

def update_pg_listings(listings):
    db = load_db()
    db["pg_listings"] = listings
    save_db(db)

# Private Messaging Driver
def get_conversations():
    return load_db().get("conversations", {})

def save_conversation(chat_id, chat_data):
    db = load_db()
    db["conversations"][chat_id] = chat_data
    save_db(db)
    return chat_data

def get_messages():
    return load_db().get("messages", [])

def save_message(msg):
    db = load_db()
    db["messages"].append(msg)
    save_db(db)
    return msg

# Campus Groups Driver
def get_groups():
    return load_db().get("groups", {})

def save_group(group_id, group_data):
    db = load_db()
    db["groups"][group_id] = group_data
    save_db(db)
    return group_data

def get_group_messages():
    return load_db().get("group_messages", [])

def save_group_message(gmsg):
    db = load_db()
    db["group_messages"].append(gmsg)
    save_db(db)
    return gmsg
