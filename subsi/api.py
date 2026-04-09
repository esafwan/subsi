import frappe
from frappe import _
from frappe.utils import today, now_datetime, get_datetime, time_diff_in_seconds
from frappe.query_builder import DocType


@frappe.whitelist()
def get_dashboard_stats(date_range: str = "today"):
    """Get dashboard statistics for the specified date range.
    
    Args:
        date_range: "today", "week", "month"
    
    Returns:
        dict with dashboard statistics
    """
    # Set date filters based on range
    if date_range == "today":
        date_filter = today()
    elif date_range == "week":
        date_filter = frappe.utils.add_days(today(), -7)
    elif date_range == "month":
        date_filter = frappe.utils.add_days(today(), -30)
    else:
        date_filter = today()
    
    WashSession = DocType("Wash Session")
    WashBay = DocType("Wash Bay")
    Subscription = DocType("Subscription")
    
    # Today's sessions count
    today_sessions = frappe.db.count("Wash Session", {"scheduled_date": today()})
    
    # Completed today
    completed_today = frappe.db.count("Wash Session", {
        "scheduled_date": today(),
        "status": "Completed"
    })
    
    # Pending sessions (Scheduled + Checked In + In Progress)
    pending_sessions = frappe.db.count("Wash Session", {
        "status": ["in", ["Scheduled", "Checked In", "In Progress"]]
    })
    
    # Revenue today
    revenue_data = frappe.db.sql("""
        SELECT COALESCE(SUM(amount), 0) as total
        FROM `tabWash Session`
        WHERE scheduled_date = %s AND payment_status = 'Paid'
    """, (today(),), as_dict=True)
    revenue_today = revenue_data[0].total if revenue_data else 0
    
    # Active subscriptions
    active_subscriptions = frappe.db.count("Subscription", {
        "status": "Active"
    })
    
    # Bay utilization (bays in use / total active bays)
    total_bays = frappe.db.count("Wash Bay", {"is_active": 1})
    bays_in_use = frappe.db.count("Wash Bay", {"status": "In Use"})
    utilization_rate = (bays_in_use / total_bays * 100) if total_bays > 0 else 0
    
    # Recent sessions (last 10)
    recent_sessions = frappe.get_all(
        "Wash Session",
        fields=["name", "customer_name", "plate_number", "status", "scheduled_date", "scheduled_time"],
        order_by="creation desc",
        limit=10
    )
    
    return {
        "today_sessions": today_sessions,
        "completed_today": completed_today,
        "pending_sessions": pending_sessions,
        "revenue_today": revenue_today,
        "active_subscriptions": active_subscriptions,
        "utilization_rate": round(utilization_rate, 1),
        "recent_sessions": recent_sessions
    }


@frappe.whitelist()
def get_customer_wash_history(customer: str, limit: int = 50):
    """Get complete wash history for a customer.
    
    Args:
        customer: Customer name/ID
        limit: Maximum number of records
    
    Returns:
        list of wash sessions
    """
    if not customer:
        frappe.throw(_("Customer is required"))
    
    sessions = frappe.get_all(
        "Wash Session",
        filters={"customer": customer},
        fields=[
            "name", "customer", "customer_name", "vehicle", "plate_number",
            "wash_plan", "subscription", "wash_bay", "assigned_to",
            "scheduled_date", "scheduled_time", "started_at", "completed_at",
            "actual_duration", "status", "payment_status", "sales_invoice", "amount",
            "customer_notes", "internal_notes", "quality_check_notes"
        ],
        order_by="scheduled_date desc, scheduled_time desc",
        limit=limit
    )
    
    return sessions


@frappe.whitelist()
def get_wash_session_summary(filters: dict = None):
    """Get paginated wash session list with filters.
    
    Args:
        filters: dict with optional filters:
            - date_from, date_to
            - status
            - customer
            - wash_bay
            - assigned_to
            - limit_start, limit_page_length
    
    Returns:
        dict with sessions list, total count, and total revenue
    """
    if filters is None:
        filters = {}
    
    conditions = {}
    
    # Date range filter
    if filters.get("date_from"):
        conditions["scheduled_date"] = [">=", filters["date_from"]]
    if filters.get("date_to"):
        if "scheduled_date" in conditions:
            conditions["scheduled_date"] = ["between", [filters["date_from"], filters["date_to"]]]
        else:
            conditions["scheduled_date"] = ["<=", filters["date_to"]]
    
    # Other filters
    if filters.get("status"):
        conditions["status"] = filters["status"]
    if filters.get("customer"):
        conditions["customer"] = filters["customer"]
    if filters.get("wash_bay"):
        conditions["wash_bay"] = filters["wash_bay"]
    if filters.get("assigned_to"):
        conditions["assigned_to"] = filters["assigned_to"]
    
    limit_start = filters.get("limit_start", 0)
    limit_page_length = filters.get("limit_page_length", 50)
    
    # Get sessions
    sessions = frappe.get_all(
        "Wash Session",
        filters=conditions,
        fields=[
            "name", "customer", "customer_name", "vehicle", "plate_number",
            "wash_plan", "subscription", "wash_bay", "assigned_to",
            "scheduled_date", "scheduled_time", "started_at", "completed_at",
            "actual_duration", "status", "payment_status", "sales_invoice", "amount"
        ],
        order_by="scheduled_date desc, scheduled_time desc",
        start=limit_start,
        limit=limit_page_length
    )
    
    # Get total count
    total_count = frappe.db.count("Wash Session", conditions)
    
    # Get total revenue for filtered sessions using raw SQL
    revenue_conditions = conditions.copy()
    revenue_conditions["payment_status"] = "Paid"
    
    # Build WHERE clause for revenue query
    where_clause = []
    values = []
    for key, value in revenue_conditions.items():
        if isinstance(value, list):
            where_clause.append(f"`{key}` {value[0]} %s")
            values.append(value[1])
        else:
            where_clause.append(f"`{key}` = %s")
            values.append(value)
    
    where_str = " AND ".join(where_clause) if where_clause else "1=1"
    revenue_sql = f"SELECT COALESCE(SUM(amount), 0) FROM `tabWash Session` WHERE {where_str}"
    total_revenue = frappe.db.sql(revenue_sql, values)[0][0] if values else 0
    
    return {
        "sessions": sessions,
        "total_count": total_count,
        "total_revenue": total_revenue
    }


@frappe.whitelist()
def create_wash_session(data: dict):
    """Create a new wash session.
    
    Args:
        data: dict with session data:
            - customer (required)
            - vehicle (required)
            - wash_plan (optional)
            - subscription (optional)
            - wash_bay (optional)
            - scheduled_date (required)
            - scheduled_time (optional)
            - notes (optional)
    
    Returns:
        dict with name and message
    """
    if not data.get("customer"):
        frappe.throw(_("Customer is required"))
    if not data.get("vehicle"):
        frappe.throw(_("Vehicle is required"))
    if not data.get("scheduled_date"):
        frappe.throw(_("Scheduled date is required"))
    
    # Validate customer exists
    if not frappe.db.exists("Customer", data["customer"]):
        frappe.throw(_("Customer not found"))
    
    # Validate vehicle exists and belongs to customer
    vehicle_doc = frappe.get_doc("Subsi Vehicle", data["vehicle"])
    if vehicle_doc.customer != data["customer"]:
        frappe.throw(_("Vehicle does not belong to the selected customer"))
    
    # Create session document
    session = frappe.new_doc("Wash Session")
    session.customer = data["customer"]
    session.vehicle = data["vehicle"]
    session.scheduled_date = data["scheduled_date"]
    
    if data.get("scheduled_time"):
        session.scheduled_time = data["scheduled_time"]
    
    if data.get("wash_plan"):
        session.wash_plan = data["wash_plan"]
        # Get amount from wash plan if linked to subscription plan
        wash_plan_doc = frappe.get_doc("Wash Plan", data["wash_plan"])
        if wash_plan_doc.subscription_plan:
            plan_doc = frappe.get_doc("Subscription Plan", wash_plan_doc.subscription_plan)
            session.amount = plan_doc.cost
    
    if data.get("subscription"):
        session.subscription = data["subscription"]
    
    if data.get("wash_bay"):
        session.wash_bay = data["wash_bay"]
    
    if data.get("notes"):
        session.customer_notes = data["notes"]
    
    session.status = "Scheduled"
    session.payment_status = "Pending"
    
    session.insert()
    
    return {
        "name": session.name,
        "message": "Wash session created successfully"
    }


@frappe.whitelist()
def update_session_status(session: str, status: str, notes: str = None):
    """Update wash session status with validation.
    
    Args:
        session: Session name/ID
        status: New status
        notes: Optional notes
    
    Returns:
        dict with success message
    """
    if not session:
        frappe.throw(_("Session is required"))
    if not status:
        frappe.throw(_("Status is required"))
    
    # Validate session exists
    if not frappe.db.exists("Wash Session", session):
        frappe.throw(_("Session not found"))
    
    session_doc = frappe.get_doc("Wash Session", session)
    
    # Valid status transitions
    valid_transitions = {
        "Scheduled": ["Checked In", "Cancelled", "No Show"],
        "Checked In": ["In Progress", "Cancelled"],
        "In Progress": ["Quality Check", "Completed", "Cancelled"],
        "Quality Check": ["Completed", "In Progress"],
        "Completed": [],
        "Cancelled": ["Scheduled"],
        "No Show": ["Scheduled"]
    }
    
    current_status = session_doc.status
    
    if status != current_status and status not in valid_transitions.get(current_status, []):
        frappe.throw(_(f"Invalid status transition from {current_status} to {status}"))
    
    # Update timestamps based on status
    if status == "In Progress" and not session_doc.started_at:
        session_doc.started_at = now_datetime()
    
    if status == "Completed":
        session_doc.completed_at = now_datetime()
        if session_doc.started_at:
            session_doc.actual_duration = int(time_diff_in_seconds(
                session_doc.completed_at, session_doc.started_at
            ) / 60)
    session_doc.status = status
    
    if notes:
        session_doc.internal_notes = notes
    
    session_doc.save()
    
    return {
        "name": session_doc.name,
        "message": f"Session status updated to {status}"
    }


@frappe.whitelist()
def get_wash_bay_status(date: str = None):
    """Get real-time status of all wash bays.
    
    Args:
        date: Date to check schedule for (default: today)
    
    Returns:
        list of bays with status info
    """
    if not date:
        date = today()
    
    bays = frappe.get_all(
        "Wash Bay",
        filters={"is_active": 1},
        fields=["name", "bay_name", "bay_code", "status", "bay_type", "capacity", "location", "current_session"]
    )
    
    for bay in bays:
        # Get today's sessions for this bay
        today_sessions = frappe.db.count("Wash Session", {
            "wash_bay": bay["name"],
            "scheduled_date": date
        })
        bay["today_sessions"] = today_sessions
        
        # Get current session details if any
        if bay["current_session"]:
            current = frappe.get_doc("Wash Session", bay["current_session"])
            bay["current_session_details"] = {
                "customer_name": current.customer_name,
                "plate_number": current.plate_number,
                "status": current.status,
                "started_at": current.started_at
            }
        
        # Get next scheduled session
        next_session = frappe.get_all(
            "Wash Session",
            filters={
                "wash_bay": bay["name"],
                "scheduled_date": [">=", date],
                "status": ["in", ["Scheduled", "Checked In"]]
            },
            fields=["name", "customer_name", "scheduled_date", "scheduled_time"],
            order_by="scheduled_date asc, scheduled_time asc",
            limit=1
        )
        if next_session:
            bay["next_session"] = next_session[0]
    
    return bays


@frappe.whitelist()
def search_customers(query: str = None):
    """Search customers by name, phone, or email.
    
    Args:
        query: Search string (optional, returns all if empty)
    
    Returns:
        list of matching customers
    """
    fields = ["name", "customer_name", "customer_type", "mobile_no", "email_id"]
    
    if not query:
        # Return all customers if no query
        return frappe.get_all("Customer", fields=fields, limit=100)
    
    # Search in Customer doctype
    customers = frappe.get_all(
        "Customer",
        or_filters=[
            ["customer_name", "like", f"%{query}%"],
            ["mobile_no", "like", f"%{query}%"],
            ["email_id", "like", f"%{query}%"]
        ],
        fields=fields,
        limit=20
    )
    
    return customers


@frappe.whitelist()
def get_customer_vehicles(customer: str):
    """Get all vehicles for a customer with subscription status.
    
    Args:
        customer: Customer name/ID
    
    Returns:
        list of vehicles with subscription info
    """
    if not customer:
        frappe.throw(_("Customer is required"))
    
    vehicles = frappe.get_all(
        "Subsi Vehicle",
        filters={"customer": customer, "is_active": 1},
        fields=["name", "plate_number", "make", "model", "year", "color", "vehicle_type", "vin"]
    )
    
    for vehicle in vehicles:
        # Check for active subscription
        subscription = check_vehicle_subscription(vehicle["name"])
        vehicle["subscription"] = subscription
    
    return vehicles


@frappe.whitelist()


@frappe.whitelist()
def get_all_vehicles(limit: int = 100):
    """Get all vehicles with customer info.
    
    Args:
        limit: Maximum number of vehicles to return
    
    Returns:
        list of vehicles with customer details
    """
    vehicles = frappe.get_all(
        "Subsi Vehicle",
        filters={"is_active": 1},
        fields=["name", "plate_number", "make", "model", "year", "color", "vehicle_type", "customer"],
        limit=limit
    )
    
    # Enrich with customer name
    for vehicle in vehicles:
        if vehicle.get("customer"):
            customer_name = frappe.db.get_value("Customer", vehicle["customer"], "customer_name")
            vehicle["customer_name"] = customer_name
        
        # Check subscription
        subscription = check_vehicle_subscription(vehicle["name"])
        vehicle["subscription"] = subscription
    
    return vehicles
def check_vehicle_subscription(vehicle: str):
    """Check if vehicle has active subscription.
    
    Args:
        vehicle: Vehicle name/ID
    
    Returns:
        dict with subscription info
    """
    if not vehicle:
        frappe.throw(_("Vehicle is required"))
    
    # Find active subscriptions for this vehicle
    # Through the Subscription -> Subscription Vehicle child table relationship
    subscriptions = frappe.get_all(
        "Subscription",
        filters={
            "status": "Active"
        },
        fields=["name", "party", "start_date"]
    )
    
    for sub in subscriptions:
        # Check if this subscription has the vehicle
        has_vehicle = frappe.db.exists(
            "Subscription Vehicle",
            {
                "parent": sub["name"],
                "vehicle": vehicle
            }
        )
        
        if has_vehicle:
            # Get plan from Subscription Plan Detail child table
            plan_details = frappe.get_all(
                "Subscription Plan Detail",
                filters={"parent": sub["name"]},
                fields=["plan"],
                limit=1
            )
            plan_name = plan_details[0]["plan"] if plan_details else None
            
            # Get end date from subscription doc
            sub_doc = frappe.get_doc("Subscription", sub["name"])
            end_date = sub_doc.current_invoice_end
            
            return {
                "has_subscription": True,
                "subscription": sub["name"],
                "plan": plan_name,
                "valid_until": end_date
            }
    
    return {
        "has_subscription": False,
        "subscription": None,
        "plan": None,
        "valid_until": None
    }


@frappe.whitelist()
def get_wash_plans():
    """Get all active wash plans.
    
    Returns:
        list of wash plans
    """
    plans = frappe.get_all(
        "Wash Plan",
        filters={"is_active": 1},
        fields=["name", "plan_name", "plan_code", "wash_type", "estimated_duration", "display_color"]
    )
    return plans


@frappe.whitelist()
def get_active_subscriptions():
    """Get all active subscriptions with customer and vehicle details.
    
    Returns:
        list of subscriptions
    """
    subscriptions = frappe.get_all(
        "Subscription",
        filters={"status": "Active"},
        fields=["name", "party", "party_type", "start_date", "status"]
    )
    
    for sub in subscriptions:
        # Get vehicles for this subscription
        vehicles = frappe.get_all(
            "Subscription Vehicle",
            filters={"parent": sub["name"]},
            fields=["vehicle", "vehicle_name"]
        )
        sub["vehicles"] = vehicles
        
        # Get plan from child table
        plan_details = frappe.get_all(
            "Subscription Plan Detail",
            filters={"parent": sub["name"]},
            fields=["plan"],
            limit=1
        )
        if plan_details:
            sub["plan"] = plan_details[0]["plan"]


def on_wash_session_submit(doc, method=None):
    """Handle wash session submit event."""
    # Update bay status if assigned
    if doc.wash_bay:
        bay = frappe.get_doc("Wash Bay", doc.wash_bay)
        bay.status = "In Use"
        bay.current_session = doc.name
        bay.save()


def on_wash_session_cancel(doc, method=None):
    """Handle wash session cancel event."""
    # Free up the bay if assigned
    if doc.wash_bay:
        bay = frappe.get_doc("Wash Bay", doc.wash_bay)
        bay.status = "Available"
        bay.current_session = None
        bay.save()


def on_wash_session_update(doc, method=None):
    """Handle wash session update event."""
    # Update bay status based on session status
    if doc.wash_bay:
        bay = frappe.get_doc("Wash Bay", doc.wash_bay)
        
        if doc.status in ["In Progress"]:
            bay.status = "In Use"
            bay.current_session = doc.name
        elif doc.status in ["Completed", "Cancelled", "No Show"]:
            bay.status = "Available"
            bay.current_session = None
        
        bay.save()
