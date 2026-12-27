from flask import Flask, jsonify, request
from flask_cors import CORS
import os
import uuid
import re
from datetime import datetime
import database as db

# --- DUAL-LAYER PREMIUM INPUT VALIDATION HELPERS ---
def validate_email_domain(email):
    # Enforces strictly Graphic Era student domains
    return bool(re.match(r"^[a-zA-Z0-9_.+-]+@(geu\.edu|gehu\.ac\.in)$", email))

def validate_indian_phone(phone):
    # Enforces exactly 10-digit Indian mobile format
    return bool(re.match(r"^[6-9]\d{9}$", phone))

def validate_alphabetic_name(name):
    # Enforces letters and spaces only, 2-50 characters
    return bool(re.match(r"^[A-Za-z\s]{2,50}$", name))

def validate_password_strength(password):
    # Enforces at least 6 characters with both letters and numbers
    if len(password) < 6:
        return False
    has_letter = any(c.isalpha() for c in password)
    has_digit = any(c.isdigit() for c in password)
    return has_letter and has_digit

app = Flask(__name__)
# Enable CORS for frontend local development
CORS(app, resources={r"/api/*": {"origins": "*"}})

# GENDER SAFETY SHIELD: Initialize as None on launch!
# This guarantees that unauthenticated requests route directly to the PWA Landing screen.
CURRENT_USER_ID = None

# Helper check: can current user message recipient?
# Male cannot message Female unless she messaged first!
def can_user_message(sender_id, recipient_id):
    if not sender_id or not recipient_id:
        return False
        
    users = db.get_users()
    sender = users.get(sender_id)
    recipient = users.get(recipient_id)
    
    if not sender or not recipient:
        return True
        
    # If Male is texting Female, verify she started it
    if sender.get("gender") == "Male" and recipient.get("gender") == "Female":
        sorted_uids = sorted([sender_id, recipient_id])
        chat_id = f"{sorted_uids[0]}_{sorted_uids[1]}"
        messages = db.get_messages()
        # Find if she has ever sent any message in this chat
        for m in messages:
            if m["chat_id"] == chat_id and m["sender_id"] == recipient_id:
                return True
        return False
        
    return True

# Helper: mask female student phone number if being viewed by a male student
def public_user(user):
    """Never send password hashes or plaintext passwords to the client."""
    if not user:
        return None
    return {k: v for k, v in user.items() if k != "password"}

def json_body():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}

def mask_phone_for_safety(viewer_id, target_user):
    if not target_user:
        return None

    masked_user = public_user(target_user)
    if not viewer_id:
        # If unauthenticated, mask all phone numbers for generic safety
        masked_user["phone"] = "🔒 Sign in to view"
        return masked_user

    users = db.get_users()
    viewer = users.get(viewer_id)

    if viewer and viewer.get("gender") == "Male" and target_user.get("gender") == "Female":
        masked_user["phone"] = "🔒 Protected for safety"

    return masked_user

@app.route('/api/auth/status', methods=['GET'])
def auth_status():
    users = db.get_users()
    current_user = public_user(users.get(CURRENT_USER_ID)) if CURRENT_USER_ID else None
    
    # Mask other users' phone numbers as appropriate
    serialized_users = []
    for u in users.values():
        serialized_users.append(mask_phone_for_safety(CURRENT_USER_ID, u))
        
    return jsonify({
        "current_user": current_user,
        "all_users": serialized_users
    })

@app.route('/api/auth/switch', methods=['POST'])
def switch_user():
    global CURRENT_USER_ID
    data = json_body()
    target_uid = data.get("uid")
    users = db.get_users()
    if target_uid in users:
        CURRENT_USER_ID = target_uid
        return jsonify({"success": True, "user": public_user(users[target_uid])})
    return jsonify({"success": False, "error": "User not found"}), 404

@app.route('/api/auth/login', methods=['POST'])
def login():
    global CURRENT_USER_ID
    data = json_body()
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Missing email or password"}), 400

    users = db.get_users()
    matched_user = None
    for u in users.values():
        if u.get("email") == email.strip().lower() and u.get("password") == password:
            matched_user = u
            break

    if matched_user:
        CURRENT_USER_ID = matched_user["uid"]
        return jsonify({"success": True, "user": public_user(matched_user)})
    
    return jsonify({"error": "Invalid email or password credentials."}), 401

@app.route('/api/auth/logout', methods=['POST'])
def logout():
    global CURRENT_USER_ID
    CURRENT_USER_ID = None
    return jsonify({"success": True, "message": "Logged out successfully"})

@app.route('/api/users/signup', methods=['POST'])
def signup():
    data = json_body()
    phone = data.get("phone")
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    gender = data.get("gender", "Male")
    college = data.get("college")
    course = data.get("course")
    year = data.get("year")
    bio = data.get("bio", "")

    if not all([phone, name, email, password, college, course, year]):
        return jsonify({"error": "Missing required registration fields"}), 400

    phone_clean = phone.strip()
    email_clean = email.strip().lower()
    name_clean = name.strip()

    if not validate_alphabetic_name(name_clean):
        return jsonify({"error": "🔒 Name can only contain letters and spaces (min 2 characters)."}), 400

    if not validate_email_domain(email_clean):
        return jsonify({"error": "🔒 Registration is restricted strictly to Graphic Era University students (@geu.edu or @gehu.ac.in)."}), 400

    if not validate_indian_phone(phone_clean):
        return jsonify({"error": "🔒 Please enter a valid 10-digit mobile number starting with 6-9."}), 400

    if not validate_password_strength(password):
        return jsonify({"error": "🔒 Password must be at least 6 characters and contain both letters and numbers."}), 400

    users = db.get_users()
    for u in users.values():
        if u.get("email") == email_clean:
            return jsonify({"error": "Email is already registered"}), 400
        if u.get("phone") == phone_clean:
            return jsonify({"error": "Phone number is already registered"}), 400

    new_uid = f"user_{len(users) + 1}"
    new_user = {
        "uid": new_uid,
        "name": name_clean,
        "email": email_clean,
        "password": password,
        "phone": phone_clean,
        "gender": gender,
        "college": college,
        "course": course,
        "year": year,
        "verification_status": "unverified",
        "verified_by": [],
        "bio": bio[:150]
    }
    
    db.save_user(new_user)
    
    global CURRENT_USER_ID
    CURRENT_USER_ID = new_uid
    
    return jsonify({"success": True, "user": public_user(new_user)}), 201

# --- COMMUNITY VERIFICATION ENDPOINTS ---

@app.route('/api/verification/request', methods=['POST'])
def request_verification():
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    users = db.get_users()
    me = users.get(CURRENT_USER_ID)
    if not me:
        return jsonify({"error": "Unauthorized"}), 401

    if me["verification_status"] == "verified":
        return jsonify({"error": "Already verified"}), 400

    reqs = db.get_verification_requests()
    for r in reqs:
        if r["target_uid"] == CURRENT_USER_ID:
            return jsonify({"error": "Verification request already pending"}), 400

    new_req = {
        "request_id": f"req_{len(reqs) + 1}",
        "target_uid": CURRENT_USER_ID,
        "approvers": [],
        "status": "pending",
        "created_at": datetime.now().isoformat()
    }
    
    reqs.append(new_req)
    db.save_verification_requests(reqs)
    
    me["verification_status"] = "pending"
    db.save_user(me)

    return jsonify({"success": True, "request": new_req})

@app.route('/api/verification/pending', methods=['GET'])
def get_pending_verifications():
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    users = db.get_users()
    me = users.get(CURRENT_USER_ID)
    if not me:
        return jsonify({"error": "Unauthorized"}), 401

    reqs = db.get_verification_requests()
    pending = []
    
    for r in reqs:
        target = users.get(r["target_uid"])
        if r["status"] == "pending" and r["target_uid"] != CURRENT_USER_ID and target and target["college"] == me["college"]:
            pending.append({
                "request_id": r["request_id"],
                "target_user": mask_phone_for_safety(CURRENT_USER_ID, target),
                "approvers_count": len(r["approvers"]),
                "already_approved": CURRENT_USER_ID in r["approvers"],
                "created_at": r["created_at"]
            })
            
    return jsonify({"pending": pending})

@app.route('/api/verification/approve', methods=['POST'])
def approve_verification():
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    users = db.get_users()
    me = users.get(CURRENT_USER_ID)
    if not me:
        return jsonify({"error": "Unauthorized"}), 401

    if me["verification_status"] != "verified":
        return jsonify({"error": "Only verified students can confirm identity."}), 403

    data = json_body()
    request_id = data.get("request_id")
    action = data.get("action")
    
    reqs = db.get_verification_requests()
    target_req = None
    for r in reqs:
        if r["request_id"] == request_id:
            target_req = r
            break

    if not target_req:
        return jsonify({"error": "Request not found"}), 404

    target_user = users.get(target_req["target_uid"])
    if not target_user:
        return jsonify({"error": "Target user not found"}), 404

    if target_user["college"] != me["college"]:
        return jsonify({"error": "Can only verify students from your own college."}), 403

    if action == "approve":
        if CURRENT_USER_ID in target_req["approvers"]:
            return jsonify({"error": "Already approved by you"}), 400
        
        target_req["approvers"].append(CURRENT_USER_ID)
        
        if len(target_req["approvers"]) >= 3:
            target_req["status"] = "approved"
            target_user["verification_status"] = "verified"
            target_user["verified_by"] = target_req["approvers"]
            db.save_user(target_user)
            
        db.save_verification_requests(reqs)
        return jsonify({"success": True, "request": target_req, "user": mask_phone_for_safety(CURRENT_USER_ID, target_user)})
        
    elif action == "reject":
        return jsonify({"success": True, "message": "Feedback recorded."})
        
    return jsonify({"error": "Invalid action"}), 400


# --- ROOMMATE ENDPOINTS ---

@app.route('/api/roommates', methods=['GET'])
def get_roommates():
    posts = db.get_roommate_posts()
    users = db.get_users()
    
    gender = request.args.get("gender")
    max_budget = request.args.get("budget")
    area = request.args.get("area")
    
    filtered = []
    for p in posts:
        author = users.get(p["author_id"])
        if not author:
            continue
            
        if gender and p["gender_preference"].lower() != gender.lower() and p["gender_preference"].lower() != "any":
            continue
        if max_budget and int(p["budget"]) > int(max_budget):
            continue
        if area and area.lower() not in p["area_preference"].lower():
            continue
            
        masked_author = mask_phone_for_safety(CURRENT_USER_ID, author)
        filtered.append({
            "post": p,
            "author": {
                "uid": masked_author["uid"],
                "name": masked_author["name"],
                "gender": masked_author["gender"],
                "college": masked_author["college"],
                "course": masked_author["course"],
                "year": masked_author["year"],
                "verification_status": masked_author["verification_status"],
                "phone": masked_author["phone"] if masked_author["verification_status"] == "verified" else "XXXXXXXXXX"
            }
        })
    return jsonify(filtered)

@app.route('/api/roommates', methods=['POST'])
def add_roommate():
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    users = db.get_users()
    me = users.get(CURRENT_USER_ID)
    if not me:
        return jsonify({"error": "Unauthorized"}), 401

    data = json_body()
    budget = data.get("budget")
    area_preference = data.get("area_preference")
    gender_preference = data.get("gender_preference")
    move_in_date = data.get("move_in_date")
    lifestyle_preference = data.get("lifestyle_preference", "")

    if not all([budget, area_preference, gender_preference, move_in_date]):
        return jsonify({"error": "Missing required roommate posting fields"}), 400

    try:
        budget_int = int(budget)
        if budget_int < 500 or budget_int > 50000:
            return jsonify({"error": "🔒 Please enter a monthly budget between ₹500 and ₹50,000."}), 400
    except ValueError:
        return jsonify({"error": "🔒 Budget must be a numeric amount."}), 400

    area_clean = area_preference.strip()
    if not area_clean or len(area_clean) < 2 or len(area_clean) > 50:
        return jsonify({"error": "🔒 Locality/Area preference must be between 2 and 50 characters."}), 400

    try:
        move_in = datetime.fromisoformat(move_in_date).date()
        if move_in < datetime.now().date():
            return jsonify({"error": "🔒 Move-in date cannot be in the past."}), 400
    except Exception:
        return jsonify({"error": "🔒 Please enter a valid date format."}), 400

    new_post = {
        "post_id": f"roommate_{uuid.uuid4().hex[:8]}",
        "author_id": CURRENT_USER_ID,
        "budget": budget_int,
        "area_preference": area_clean,
        "gender_preference": gender_preference,
        "move_in_date": move_in_date,
        "lifestyle_preference": lifestyle_preference[:150],
        "created_at": datetime.now().isoformat()
    }
    
    db.save_roommate_post(new_post)
    return jsonify({"success": True, "post": new_post}), 201


# --- TRAVEL BUDDY ENDPOINTS ---

@app.route('/api/travel', methods=['GET'])
def get_travel():
    posts = db.get_travel_posts()
    users = db.get_users()
    
    pickup = request.args.get("pickup")
    dest = request.args.get("destination")
    
    filtered = []
    for p in posts:
        author = users.get(p["author_id"])
        if not author:
            continue
            
        if pickup and pickup.lower() not in p["pickup_area"].lower():
            continue
        if dest and dest.lower() not in p["destination"].lower():
            continue
            
        masked_author = mask_phone_for_safety(CURRENT_USER_ID, author)
        filtered.append({
            "post": p,
            "author": {
                "uid": masked_author["uid"],
                "name": masked_author["name"],
                "gender": masked_author["gender"],
                "college": masked_author["college"],
                "course": masked_author["course"],
                "year": masked_author["year"],
                "verification_status": masked_author["verification_status"],
                "phone": masked_author["phone"] if masked_author["verification_status"] == "verified" else "XXXXXXXXXX"
            }
        })
    return jsonify(filtered)

@app.route('/api/travel', methods=['POST'])
def add_travel():
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    users = db.get_users()
    me = users.get(CURRENT_USER_ID)
    if not me:
        return jsonify({"error": "Unauthorized"}), 401

    data = json_body()
    pickup_area = data.get("pickup_area")
    destination = data.get("destination")
    time = data.get("time")
    available_seats = data.get("available_seats")
    vehicle_type = data.get("vehicle_type", "Not specified")

    if not all([pickup_area, destination, time, available_seats]):
        return jsonify({"error": "Missing required commute route fields"}), 400

    pickup_clean = pickup_area.strip()
    if not pickup_clean or len(pickup_clean) < 2 or len(pickup_clean) > 50:
        return jsonify({"error": "🔒 Pickup starting point must be between 2 and 50 characters."}), 400

    dest_clean = destination.strip()
    if not dest_clean or len(dest_clean) < 2 or len(dest_clean) > 50:
        return jsonify({"error": "🔒 Destination endpoint must be between 2 and 50 characters."}), 400

    try:
        seats_int = int(available_seats)
        if seats_int < 1 or seats_int > 6:
            return jsonify({"error": "🔒 Available seats must be a number between 1 and 6."}), 400
    except ValueError:
        return jsonify({"error": "🔒 Available seats must be a valid number."}), 400

    time_clean = time.strip()
    if not time_clean or len(time_clean) < 2 or len(time_clean) > 30:
        return jsonify({"error": "🔒 Commute time must be between 2 and 30 characters."}), 400

    new_post = {
        "post_id": f"travel_{uuid.uuid4().hex[:8]}",
        "author_id": CURRENT_USER_ID,
        "pickup_area": pickup_clean,
        "destination": dest_clean,
        "time": time_clean,
        "available_seats": seats_int,
        "vehicle_type": (vehicle_type or "Not specified")[:50],
        "created_at": datetime.now().isoformat()
    }
    
    db.save_travel_post(new_post)
    return jsonify({"success": True, "post": new_post}), 201


# --- PG DISCOVERY ENDPOINTS ---

@app.route('/api/pgs', methods=['GET'])
def get_pgs():
    return jsonify(db.get_pg_listings())

@app.route('/api/pgs/<pg_id>/review', methods=['POST'])
def add_pg_review(pg_id):
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    users = db.get_users()
    me = users.get(CURRENT_USER_ID)
    if not me:
        return jsonify({"error": "Unauthorized"}), 401

    if me.get("verification_status") != "verified":
        return jsonify({"error": "Only verified students can submit staying reviews."}), 403
        
    data = json_body()
    rating = data.get("rating")
    comment = data.get("comment")
    
    if not all([rating, comment]):
        return jsonify({"error": "Missing rating or review comment"}), 400

    try:
        rating_val = float(rating)
        if rating_val < 1.0 or rating_val > 5.0:
            return jsonify({"error": "🔒 Rating must be between 1 and 5."}), 400
    except ValueError:
        return jsonify({"error": "🔒 Rating must be a valid number."}), 400

    comment_clean = comment.strip()
    if not comment_clean or len(comment_clean) > 300:
        return jsonify({"error": "🔒 Review comment is limited to 300 characters."}), 400
        
    listings = db.get_pg_listings()
    target_pg = None
    for pg in listings:
        if pg["pg_id"] == pg_id:
            target_pg = pg
            break
            
    if not target_pg:
        return jsonify({"error": "PG not found"}), 404
        
    new_review = {
        "student_name": me["name"],
        "rating": rating_val,
        "comment": comment_clean
    }

    target_pg.setdefault("reviews", []).append(new_review)
    target_pg["last_verified_date"] = datetime.now().date().isoformat()
    db.update_pg_listings(listings)
    
    return jsonify({"success": True, "review": new_review})

@app.route('/api/pgs/<pg_id>/report', methods=['POST'])
def report_pg_outdated(pg_id):
    listings = db.get_pg_listings()
    target_pg = None
    for pg in listings:
        if pg["pg_id"] == pg_id:
            target_pg = pg
            break
            
    if not target_pg:
        return jsonify({"error": "PG not found"}), 404
        
    target_pg["outdated_reports"] = int(target_pg.get("outdated_reports") or 0) + 1
    db.update_pg_listings(listings)
    
    return jsonify({"success": True, "outdated_reports": target_pg["outdated_reports"]})


# --- DIRECT MESSAGING ENDPOINTS ---

@app.route('/api/messages/chats', methods=['GET'])
def get_direct_chats():
    if not CURRENT_USER_ID:
        return jsonify([]), 200
        
    conversations = db.get_conversations()
    users = db.get_users()
    
    chats = []
    for chat_id, chat in conversations.items():
        if chat["user_a"] == CURRENT_USER_ID or chat["user_b"] == CURRENT_USER_ID:
            recipient_id = chat["user_b"] if chat["user_a"] == CURRENT_USER_ID else chat["user_a"]
            recipient = users.get(recipient_id)
            if not recipient:
                continue
                
            masked_rec = mask_phone_for_safety(CURRENT_USER_ID, recipient)
            chats.append({
                "chat_id": chat_id,
                "recipient": {
                    "uid": masked_rec["uid"],
                    "name": masked_rec["name"],
                    "gender": masked_rec["gender"],
                    "course": masked_rec["course"],
                    "year": masked_rec["year"],
                    "verification_status": masked_rec["verification_status"]
                },
                "last_message": chat["last_message"]
            })
            
    chats.sort(key=lambda x: x["last_message"]["timestamp"] if x["last_message"] else "", reverse=True)
    return jsonify(chats)

@app.route('/api/messages/chat/<recipient_id>', methods=['GET'])
def get_chat_history(recipient_id):
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    messages = db.get_messages()
    users = db.get_users()
    
    sorted_uids = sorted([CURRENT_USER_ID, recipient_id])
    target_chat_id = f"{sorted_uids[0]}_{sorted_uids[1]}"
    
    history = [m for m in messages if m["chat_id"] == target_chat_id]
    
    recipient = users.get(recipient_id)
    masked_recipient = mask_phone_for_safety(CURRENT_USER_ID, recipient) if recipient else None
    
    return jsonify({
        "chat_id": target_chat_id,
        "recipient": {
            "uid": masked_recipient["uid"] if masked_recipient else recipient_id,
            "name": masked_recipient["name"] if masked_recipient else "Campus Student",
            "gender": masked_recipient["gender"] if masked_recipient else "Male",
            "course": masked_recipient["course"] if masked_recipient else "",
            "year": masked_recipient["year"] if masked_recipient else "",
            "verification_status": masked_recipient["verification_status"] if masked_recipient else "unverified",
            "phone": masked_recipient["phone"] if masked_recipient else ""
        },
        "messages": history,
        "can_message": can_user_message(CURRENT_USER_ID, recipient_id)
    })

@app.route('/api/messages/send', methods=['POST'])
def send_direct_message():
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    data = json_body()
    recipient_id = data.get("recipient_id")
    text = data.get("text")
    
    if not recipient_id or not text:
        return jsonify({"error": "Missing recipient_id or message text"}), 400

    text_clean = text.strip()
    if not text_clean or len(text_clean) > 500:
        return jsonify({"error": "🔒 Message cannot be empty and is limited to 500 characters."}), 400
        
    if not can_user_message(CURRENT_USER_ID, recipient_id):
        return jsonify({
            "error": "🔒 Safety Guard: To ensure student privacy, male students cannot initiate direct messages to female classmates. Please wait for her to start the conversation first, or coordinate in Campus Channels."
        }), 403

    sorted_uids = sorted([CURRENT_USER_ID, recipient_id])
    chat_id = f"{sorted_uids[0]}_{sorted_uids[1]}"
    
    new_msg = {
        "message_id": f"msg_{uuid.uuid4().hex[:8]}",
        "chat_id": chat_id,
        "sender_id": CURRENT_USER_ID,
        "receiver_id": recipient_id,
        "text": text,
        "timestamp": datetime.now().isoformat()
    }
    
    db.save_message(new_msg)
    
    conversations = db.get_conversations()
    conversations[chat_id] = {
        "chat_id": chat_id,
        "user_a": sorted_uids[0],
        "user_b": sorted_uids[1],
        "last_message": {
            "text": text,
            "sender_id": CURRENT_USER_ID,
            "timestamp": new_msg["timestamp"]
        }
    }
    db.save_conversation(chat_id, conversations[chat_id])
    
    return jsonify({"success": True, "message": new_msg}), 201


# --- CAMPUS GROUPS ENDPOINTS ---

@app.route('/api/groups', methods=['GET'])
def get_campus_groups():
    if not CURRENT_USER_ID:
        return jsonify([]), 200
        
    groups = db.get_groups()
    
    list_groups = []
    for g_id, g in groups.items():
        is_member = CURRENT_USER_ID in g["members"]
        list_groups.append({
            "group_id": g["group_id"],
            "name": g["name"],
            "description": g["description"],
            "type": g["type"],
            "created_by": g["created_by"],
            "members_count": len(g["members"]),
            "is_member": is_member
        })
        
    return jsonify(list_groups)

@app.route('/api/groups', methods=['POST'])
def create_group():
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    data = json_body()
    name = data.get("name")
    description = data.get("description")
    gtype = data.get("type", "general")
    
    if not name or not description:
        return jsonify({"error": "Missing name or description"}), 400
        
    new_group_id = f"group_{uuid.uuid4().hex[:6]}"
    new_group = {
        "group_id": new_group_id,
        "name": name,
        "description": description,
        "type": gtype,
        "created_by": CURRENT_USER_ID,
        "members": [CURRENT_USER_ID],
        "created_at": datetime.now().isoformat()
    }
    
    db.save_group(new_group_id, new_group)
    return jsonify({"success": True, "group": new_group}), 201

@app.route('/api/groups/<group_id>/join', methods=['POST'])
def join_group(group_id):
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    groups = db.get_groups()
    if group_id not in groups:
        return jsonify({"error": "Group not found"}), 404
        
    group = groups[group_id]
    if CURRENT_USER_ID in group["members"]:
        return jsonify({"error": "Already a member"}), 400
        
    group["members"].append(CURRENT_USER_ID)
    db.save_group(group_id, group)
    
    return jsonify({"success": True, "group": group})

@app.route('/api/groups/<group_id>/leave', methods=['POST'])
def leave_group(group_id):
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    groups = db.get_groups()
    if group_id not in groups:
        return jsonify({"error": "Group not found"}), 404
        
    group = groups[group_id]
    if CURRENT_USER_ID not in group["members"]:
        return jsonify({"error": "Not a member of this group"}), 400
        
    group["members"].remove(CURRENT_USER_ID)
    db.save_group(group_id, group)
    
    return jsonify({"success": True, "group": group})

@app.route('/api/groups/<group_id>/messages', methods=['GET'])
def get_group_messages(group_id):
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    groups = db.get_groups()
    if group_id not in groups:
        return jsonify({"error": "Group not found"}), 404
        
    group = groups[group_id]
    if CURRENT_USER_ID not in group["members"]:
        return jsonify({"error": "Must join group to read messages"}), 403
        
    messages = db.get_group_messages()
    users = db.get_users()
    
    gmessages = []
    for m in messages:
        if m["group_id"] == group_id:
            sender = users.get(m["sender_id"])
            masked_sender = mask_phone_for_safety(CURRENT_USER_ID, sender) if sender else None
            gmessages.append({
                "message_id": m["message_id"],
                "group_id": m["group_id"],
                "text": m["text"],
                "timestamp": m["timestamp"],
                "sender": {
                    "uid": masked_sender["uid"] if masked_sender else m["sender_id"],
                    "name": masked_sender["name"] if masked_sender else "Campus Student",
                    "gender": masked_sender["gender"] if masked_sender else "Male",
                    "course": masked_sender["course"] if masked_sender else "",
                    "year": masked_sender["year"] if masked_sender else "",
                    "verification_status": masked_sender["verification_status"] if masked_sender else "unverified"
                }
            })
            
    return jsonify(gmessages)

@app.route('/api/groups/<group_id>/messages/send', methods=['POST'])
def send_group_message(group_id):
    if not CURRENT_USER_ID:
        return jsonify({"error": "Unauthorized"}), 401
        
    groups = db.get_groups()
    if group_id not in groups:
        return jsonify({"error": "Group not found"}), 404
        
    group = groups[group_id]
    if CURRENT_USER_ID not in group["members"]:
        return jsonify({"error": "Must join group to send messages"}), 403
        
    data = json_body()
    text = data.get("text")
    if not text:
        return jsonify({"error": "Missing message text"}), 400

    text_clean = text.strip()
    if not text_clean or len(text_clean) > 500:
        return jsonify({"error": "🔒 Group message cannot be empty and is limited to 500 characters."}), 400

    new_gmsg = {
        "message_id": f"gmsg_{uuid.uuid4().hex[:8]}",
        "group_id": group_id,
        "sender_id": CURRENT_USER_ID,
        "text": text_clean,
        "timestamp": datetime.now().isoformat()
    }
    
    db.save_group_message(new_gmsg)
    return jsonify({"success": True, "message": new_gmsg}), 201

if __name__ == '__main__':
    # 5000 is often already taken on this machine (other local apps).
    port = int(os.environ.get("PORT", "5050"))
    app.run(debug=True, port=port)
