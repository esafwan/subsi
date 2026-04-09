# -*- coding: utf-8 -*-
import frappe
import random
from frappe.utils import today, add_days

FIRST_NAMES = ["Ahmed", "Mohammed", "Ali", "Omar", "Khalid", "Sami", "Fahad", "Nasser", "Hassan", "Yousef",
               "Sarah", "Fatima", "Aisha", "Mariam", "Noor", "Layla", "Hana", "Reem", "Noura", "Amira"]
LAST_NAMES = ["Al-Rashid", "Al-Farsi", "Al-Hassan", "Khan", "Al-Mansour", "Johnson", "Smith", "Patel", "Shah", "Al-Zaher",
              "Hassan", "Abdullah", "Rahman", "Ibrahim", "Malik", "Khan", "Ali", "Syed", "Qureshi", "Khatri"]

COMPANY_NAMES = ["Al Futtaim Motors", "Emirates Transport", "Dubai Taxi", "Abu Dhabi National Hotels",
    "Sharjah Transport", "Ras Al Khaimah Transport", "Fujairah Transport", "Ajman Transport",
    "Al Ain Taxi", "Dubai Limousine", "UAE Logistics", "Gulf Transport", "Arabian Rentals",
    "Desert Car Rental", "City Drive", "Premium Motors", "Elite Cars", "Luxury Rides"]

CAR_MAKES = ["Toyota", "Honda", "BMW", "Mercedes", "Audi", "Lexus", "Nissan", "Hyundai", "Kia", "Ford"]
CAR_MODELS = {"Toyota": ["Camry", "Corolla", "Land Cruiser", "RAV4", "Hilux"],
    "Honda": ["Civic", "Accord", "CR-V", "Pilot"],
    "BMW": ["3 Series", "5 Series", "X3", "X5"],
    "Mercedes": ["C-Class", "E-Class", "GLC", "GLE"],
    "Audi": ["A4", "A6", "Q5", "Q7"],
    "Lexus": ["ES", "RX", "LX"],
    "Nissan": ["Altima", "Maxima", "Patrol", "X-Trail"],
    "Hyundai": ["Elantra", "Sonata", "Tucson", "Santa Fe"],
    "Kia": ["Optima", "Sportage", "Sorento"],
    "Ford": ["Fusion", "Explorer", "F-150"]}
VEHICLE_TYPES = ["Sedan", "SUV", "Van", "Pickup", "Truck"]
PLATE_PREFIXES = list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
COLORS = ["White", "Black", "Silver", "Blue", "Red", "Grey", "Gold", "Green"]


def create_customers(count=30):
    customers = []
    individual_count = int(count * 0.7)
    company_count = count - individual_count
    
    for i in range(individual_count):
        first = random.choice(FIRST_NAMES)
        last = random.choice(LAST_NAMES)
        customer_name = f"{first} {last}"
        try:
            if not frappe.db.exists("Customer", customer_name):
                customer = frappe.get_doc({
                    "doctype": "Customer",
                    "customer_name": customer_name,
                    "customer_type": "Individual",
                    "mobile_no": f"+9715{random.randint(10000000, 99999999)}",
                    "email_id": f"{first.lower()}.{last.lower()}@email.com",
                    "customer_group": "Individual",
                    "territory": "Rest Of The World"})
                customer.insert(ignore_permissions=True)
                customers.append(customer.name)
                print(f"Created customer: {customer_name}")
        except Exception as e:
            print(f"Error: {e}")
            
    for i in range(company_count):
        company_name = random.choice(COMPANY_NAMES)
        if i > 0:
            company_name = f"{company_name} {i+1}"
        try:
            if not frappe.db.exists("Customer", company_name):
                customer = frappe.get_doc({
                    "doctype": "Customer",
                    "customer_name": company_name,
                    "customer_type": "Company",
                    "mobile_no": f"+9714{random.randint(1000000, 9999999)}",
                    "email_id": f"info@{company_name.lower().replace(' ', '')}.com",
                    "customer_group": "Commercial",
                    "territory": "Rest Of The World"})
                customer.insert(ignore_permissions=True)
                customers.append(customer.name)
                print(f"Created company: {company_name}")
        except Exception as e:
            print(f"Error: {e}")
            
    frappe.db.commit()
    return customers


def create_vehicles(customers, count=50):
    vehicles = []
    for customer in customers:
        num_vehicles = random.randint(1, 2)
        for v in range(num_vehicles):
            if len(vehicles) >= count:
                break
            make = random.choice(CAR_MAKES)
            model = random.choice(CAR_MODELS[make])
            vtype = random.choice(VEHICLE_TYPES)
            year = random.randint(2015, 2024)
            plate = f"{random.choice(PLATE_PREFIXES)}{random.randint(10000, 99999)}"
            try:
                if not frappe.db.exists("Subsi Vehicle", plate):
                    vehicle = frappe.get_doc({
                        "doctype": "Subsi Vehicle",
                        "plate_number": plate,
                        "customer": customer,
                        "make": make,
                        "model": model,
                        "year": year,
                        "vehicle_type": vtype,
                        "color": random.choice(COLORS),
                        "is_active": 1})
                    vehicle.insert(ignore_permissions=True)
                    vehicles.append(vehicle.name)
                    print(f"Created vehicle: {plate}")
            except Exception as e:
                print(f"Error: {e}")
                
    frappe.db.commit()
    return vehicles


def create_wash_bays():
    bays = []
    bay_configs = [
        {"name": "Bay 1", "code": "B001", "type": "Standard", "location": "Main Area"},
        {"name": "Bay 2", "code": "B002", "type": "Standard", "location": "Main Area"},
        {"name": "Bay 3", "code": "B003", "type": "Standard", "location": "Main Area"},
        {"name": "Bay 4", "code": "B004", "type": "Standard", "location": "Side Area"},
        {"name": "Bay 5", "code": "B005", "type": "Premium", "location": "VIP Area"},
        {"name": "Bay 6", "code": "B006", "type": "Truck", "location": "Heavy Vehicle Area"}]
        
    for config in bay_configs:
        try:
            if not frappe.db.exists("Wash Bay", config["name"]):
                bay = frappe.get_doc({
                    "doctype": "Wash Bay",
                    "bay_name": config["name"],
                    "bay_code": config["code"],
                    "bay_type": config["type"],
                    "status": "Available",
                    "capacity": 1,
                    "location": config["location"],
                    "is_active": 1,
                    "equipment": [
                        {"equipment_name": "Pressure Washer", "equipment_type": "Pressure Washer", "status": "Working"},
                        {"equipment_name": "Vacuum Cleaner", "equipment_type": "Vacuum", "status": "Working"}]})
                bay.insert(ignore_permissions=True)
                bays.append(bay.name)
                print(f"Created wash bay: {config['name']}")
        except Exception as e:
            print(f"Error: {e}")
            
    frappe.db.commit()
    return bays


def create_wash_plans():
    plans = []
    plan_configs = [
        {"name": "Basic Wash", "code": "BASIC", "type": "Exterior Only", "duration": 30, "price": 99,
            "services": [{"service_name": "Exterior Hand Wash"}, {"service_name": "Tire Cleaning"}, {"service_name": "Window Cleaning"}]},
        {"name": "Premium Wash", "code": "PREMIUM", "type": "Full Service", "duration": 60, "price": 199,
            "services": [{"service_name": "Exterior Hand Wash"}, {"service_name": "Interior Vacuum"}, {"service_name": "Dashboard Polish"},
                {"service_name": "Tire Cleaning"}, {"service_name": "Window Cleaning"}, {"service_name": "Air Freshener"}]},
        {"name": "Deluxe Detail", "code": "DELUXE", "type": "Detailing", "duration": 120, "price": 399,
            "services": [{"service_name": "Full Exterior Detail"}, {"service_name": "Interior Deep Clean"}, {"service_name": "Leather Conditioning"},
                {"service_name": "Wax Polish"}, {"service_name": "Engine Bay Clean"}, {"service_name": "Clay Bar Treatment"}]}]
                
    for config in plan_configs:
        try:
            if not frappe.db.exists("Wash Plan", config["name"]):
                plan = frappe.get_doc({
                    "doctype": "Wash Plan",
                    "plan_name": config["name"],
                    "plan_code": config["code"],
                    "wash_type": config["type"],
                    "estimated_duration": config["duration"],
                    "is_active": 1,
                    "description": f"{config['name']} - AED {config['price']}/month",
                    "display_color": random.choice(["#3498db", "#2ecc71", "#e74c3c", "#f39c12", "#9b59b6"]),
                    "service_items": config["services"]})
                plan.insert(ignore_permissions=True)
                plans.append(plan.name)
                print(f"Created wash plan: {config['name']}")
        except Exception as e:
            print(f"Error: {e}")
            
    frappe.db.commit()
    return plans


def create_subscriptions(vehicles, wash_plans, count=25):
    subscriptions = []
    statuses = ["Active", "Active", "Active", "Active", "Expired", "Cancelled"]
    
    for i in range(min(count, len(vehicles))):
        vehicle = vehicles[i]
        plan_name = random.choice(wash_plans) if wash_plans else None
        status = random.choice(statuses)
        vehicle_doc = frappe.get_doc("Subsi Vehicle", vehicle)
        customer = vehicle_doc.customer
        
        if status == "Active":
            start_date = add_days(today(), -random.randint(1, 90))
        elif status == "Expired":
            start_date = add_days(today(), -random.randint(120, 180))
        else:
            start_date = add_days(today(), -random.randint(30, 60))
            
        try:
            sub_doc = {"doctype": "Subscription", "party_type": "Customer", "party": customer,
                "start_date": start_date, "status": status, "generate_invoice_at_period_start": 1,
                "follow_calendar_months": 0, "generate_new_invoices_past_due_date": 0,
                "vehicles": [{"vehicle": vehicle, "is_primary": 1, "added_on": start_date}]}
            if plan_name:
                sub_doc["plans"] = [{"plan": plan_name}]
            sub = frappe.get_doc(sub_doc)
            sub.insert(ignore_permissions=True)
            subscriptions.append(sub.name)
            print(f"Created subscription: {sub.name}")
        except Exception as e:
            print(f"Error: {e}")
            
    frappe.db.commit()
    return subscriptions


def create_wash_sessions(vehicles, bays, plans, count=60):
    sessions = []
    if not vehicles:
        print("No vehicles available for sessions")
        return sessions
        
    for i in range(count):
        vehicle = random.choice(vehicles)
        vehicle_doc = frappe.get_doc("Subsi Vehicle", vehicle)
        customer = vehicle_doc.customer
        days_offset = random.randint(-90, 7)
        scheduled_date = add_days(today(), days_offset)
        
        if days_offset < -7:
            status = random.choice(["Completed"] * 7 + ["Cancelled"] * 2 + ["No Show"])
        elif days_offset < 0:
            status = random.choice(["Completed", "Checked In", "In Progress", "Quality Check", "Completed", "Completed", "Completed", "Cancelled", "No Show"])
        elif days_offset == 0:
            status = random.choice(["Scheduled", "Checked In", "In Progress", "Completed"])
        else:
            status = "Scheduled"
            
        if random.random() > 0.3 and plans:
            wash_plan = random.choice(plans)
            amount = random.choice([99, 199, 399])
        else:
            wash_plan = None
            amount = random.choice([50, 75, 100, 150, 200])
            
        wash_bay = None
        if status in ["Checked In", "In Progress", "Quality Check", "Completed"] and bays:
            wash_bay = random.choice(bays)
            
        payment_status = "Pending" if status in ["Scheduled", "Checked In", "In Progress"] else random.choice(["Pending", "Paid", "Waived", "Paid", "Paid"])
        hour = random.randint(8, 20)
        minute = random.choice([0, 30])
        scheduled_time = f"{hour:02d}:{minute:02d}"
        
        try:
            session = frappe.get_doc({
                "doctype": "Wash Session",
                "customer": customer,
                "vehicle": vehicle,
                "wash_plan": wash_plan,
                "wash_bay": wash_bay,
                "scheduled_date": scheduled_date,
                "scheduled_time": scheduled_time,
                "status": status,
                "payment_status": payment_status,
                "amount": amount})
            session.insert(ignore_permissions=True)
            sessions.append(session.name)
            print(f"Created session: {session.name}")
        except Exception as e:
            print(f"Error: {e}")
            
    frappe.db.commit()
    return sessions


def clear_test_data():
    print("\n" + "=" * 60)
    print("CLEARING TEST DATA")
    print("=" * 60)
    counts = {"Wash Sessions": 0, "Subscriptions": 0, "Wash Plans": 0, "Wash Bays": 0, "Subsi Vehicles": 0, "Customers": 0}
    
    try:
        for name in frappe.get_all("Wash Session", pluck="name"):
            frappe.delete_doc("Wash Session", name, force=True)
            counts["Wash Sessions"] += 1
        print(f"Deleted {counts['Wash Sessions']} wash sessions")
    except Exception as e:
        print(f"Error: {e}")
        
    try:
        for name in frappe.get_all("Subscription", pluck="name"):
            frappe.delete_doc("Subscription", name, force=True)
            counts["Subscriptions"] += 1
        print(f"Deleted {counts['Subscriptions']} subscriptions")
    except Exception as e:
        print(f"Error: {e}")
        
    for name in ["Basic Wash", "Premium Wash", "Deluxe Detail"]:
        if frappe.db.exists("Wash Plan", name):
            frappe.delete_doc("Wash Plan", name, force=True)
            counts["Wash Plans"] += 1
    print(f"Deleted {counts['Wash Plans']} wash plans")
    
    for name in ["Bay 1", "Bay 2", "Bay 3", "Bay 4", "Bay 5", "Bay 6"]:
        if frappe.db.exists("Wash Bay", name):
            frappe.delete_doc("Wash Bay", name, force=True)
            counts["Wash Bays"] += 1
    print(f"Deleted {counts['Wash Bays']} wash bays")
    
    try:
        for name in frappe.get_all("Subsi Vehicle", pluck="name"):
            frappe.delete_doc("Subsi Vehicle", name, force=True)
            counts["Subsi Vehicles"] += 1
        print(f"Deleted {counts['Subsi Vehicles']} vehicles")
    except Exception as e:
        print(f"Error: {e}")
        
    try:
        for name in frappe.get_all("Customer", filters={"email_id": ["like", "%@email.com"]}, pluck="name"):
            frappe.delete_doc("Customer", name, force=True)
            counts["Customers"] += 1
        for company in COMPANY_NAMES:
            for i in range(10):
                name = f"{company} {i+1}" if i > 0 else company
                if frappe.db.exists("Customer", name):
                    frappe.delete_doc("Customer", name, force=True)
                    counts["Customers"] += 1
        print(f"Deleted {counts['Customers']} customers")
    except Exception as e:
        print(f"Error: {e}")
        
    frappe.db.commit()
    print("\n" + "=" * 60)
    print("CLEAR COMPLETE!")
    print("=" * 60)
    return counts


def main():
    print("=" * 60)
    print("SUBSI TEST DATA GENERATOR")
    print("=" * 60)
    
    print("\n1. Creating customers...")
    customers = create_customers(30)
    print(f"   Total customers: {len(customers)}")
    
    print("\n2. Creating vehicles...")
    vehicles = create_vehicles(customers, 50)
    print(f"   Total vehicles: {len(vehicles)}")
    
    print("\n3. Creating wash bays...")
    bays = create_wash_bays()
    print(f"   Total bays: {len(bays)}")
    
    print("\n4. Creating wash plans...")
    plans = create_wash_plans()
    print(f"   Total plans: {len(plans)}")
    
    print("\n5. Creating subscriptions...")
    subscriptions = create_subscriptions(vehicles, plans, 25)
    print(f"   Total subscriptions: {len(subscriptions)}")
    
    print("\n6. Creating wash sessions...")
    sessions = create_wash_sessions(vehicles, bays, plans, 60)
    print(f"   Total sessions: {len(sessions)}")
    
    print("\n" + "=" * 60)
    print("TEST DATA GENERATION COMPLETE!")
    print("=" * 60)
    print(f"\nSummary:")
    print(f"  - Customers: {len(customers)}")
    print(f"  - Vehicles: {len(vehicles)}")
    print(f"  - Wash Bays: {len(bays)}")
    print(f"  - Wash Plans: {len(plans)}")
    print(f"  - Subscriptions: {len(subscriptions)}")
    print(f"  - Wash Sessions: {len(sessions)}")


if __name__ == "__main__":
    main()
