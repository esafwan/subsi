# Subsi - Subscription Vehicle Management System

## Overview

Subsi is a Frappe application for managing subscription-based vehicle wash services. It integrates with ERPNext's Subscription module to provide a complete car wash business management solution.

---

## Tech Stack

### Backend
- **Framework**: Frappe Framework (Python)
- **ERP Integration**: ERPNext Subscription Module
- **Database**: MariaDB (via Frappe ORM)
- **API**: RESTful API with Frappe whitelisted methods
- **Authentication**: Frappe Session-based + API Key support

### Frontend
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **Routing**: React Router DOM v5
- **State Management**: TanStack Query (React Query) v5
- **Frappe SDK**: frappe-react-sdk v1.10
- **UI Framework**: Tailwind CSS 3.4
- **Icons**: Lucide React
- **Notifications**: Sonner toast notifications

---

## DocType Schema

### Core DocTypes

#### 1. Wash Session (`Wash Session`)
Main entity for tracking vehicle wash appointments.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| naming_series | Select | Yes | WS-YYYY-.##### |
| customer | Link (Customer) | Yes | Linked customer |
| customer_name | Data | Auto | Fetched from customer |
| vehicle | Link (Subsi Vehicle) | Yes | Vehicle being washed |
| plate_number | Data | Auto | Fetched from vehicle |
| wash_plan | Link (Wash Plan) | No | Selected wash plan |
| subscription | Link (Subscription) | No | Linked subscription |
| wash_bay | Link (Wash Bay) | No | Assigned bay |
| assigned_to | Link (User) | No | Assigned staff |
| scheduled_date | Date | Yes | Appointment date |
| scheduled_time | Time | No | Appointment time |
| started_at | Datetime | Auto | Session start timestamp |
| completed_at | Datetime | Auto | Session end timestamp |
| actual_duration | Int | Auto | Calculated duration (minutes) |
| status | Select | Yes | Scheduled, Checked In, In Progress, Quality Check, Completed, Cancelled, No Show |
| payment_status | Select | Yes | Pending, Paid, Waived, Failed |
| sales_invoice | Link (Sales Invoice) | Auto | Generated invoice |
| amount | Currency | Auto | Calculated amount |
| customer_notes | Text | No | Customer-facing notes |
| internal_notes | Text | No | Staff notes |
| quality_check_notes | Text | No | QA notes |

#### 2. Wash Bay (`Wash Bay`)
Represents physical wash stations/bays.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| bay_name | Data | Yes | Unique name (naming field) |
| bay_code | Data | Yes | Unique code |
| status | Select | Yes | Available, In Use, Maintenance, Out of Order |
| bay_type | Select | Yes | Standard, Premium, Truck, Motorcycle |
| capacity | Int | No | Vehicles per bay (default: 1) |
| location | Data | No | Physical location/area |
| is_active | Check | Yes | Active status |
| equipment | Table (Wash Bay Equipment) | No | Linked equipment |
| maintenance_notes | Text | No | Maintenance log |
| current_session | Link (Wash Session) | Auto | Currently assigned session |

#### 3. Subsi Vehicle (`Subsi Vehicle`)
Vehicle records linked to customers.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| plate_number | Data | Yes | Unique plate (naming field) |
| customer | Link (Customer) | Yes | Owner |
| make | Data | No | Vehicle make |
| model | Data | No | Vehicle model |
| year | Int | No | Manufacturing year |
| color | Data | No | Vehicle color |
| vehicle_type | Select | No | Sedan, SUV, Van, Pickup, Truck |
| vin | Data | No | VIN number |
| is_active | Check | Yes | Active status |
| notes | Small Text | No | Additional notes |

#### 4. Wash Plan (`Wash Plan`)
Defines service packages.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| plan_name | Data | Yes | Unique name (naming field) |
| plan_code | Data | Yes | Unique code |
| is_active | Check | Yes | Active status |
| subscription_plan | Link (Subscription Plan) | No | Linked ERPNext plan |
| wash_type | Select | Yes | Exterior Only, Interior Only, Full Service, Detailing |
| description | Text | No | Plan description |
| display_color | Color | No | UI color code |
| estimated_duration | Int | No | Estimated time (minutes) |
| service_items | Table (Wash Plan Service) | No | Included services |

### Child DocTypes

#### 5. Subscription Vehicle (`Subscription Vehicle`)
Child table linking vehicles to subscriptions.

| Field | Type | Description |
|-------|------|-------------|
| vehicle | Link (Subsi Vehicle) | Vehicle reference |
| plate_number | Data | Fetched from vehicle |
| vehicle_type | Data | Fetched from vehicle |
| is_primary | Check | Primary vehicle flag |
| added_on | Date | Addition date |

#### 6. Wash Plan Service (`Wash Plan Service`)
Child table for wash plan services.

| Field | Type | Description |
|-------|------|-------------|
| service_name | Data | Service name |
| service_description | Small Text | Service details |

#### 7. Wash Bay Equipment (`Wash Bay Equipment`)
Child table for bay equipment.

| Field | Type | Description |
|-------|------|-------------|
| equipment_name | Data | Equipment name |
| equipment_type | Select | Pressure Washer, Vacuum, Steam Cleaner, Polisher, Other |
| status | Select | Working, Needs Service, Out of Order |
| last_service_date | Date | Last maintenance |

### Custom Fields

#### ERPNext Subscription Extension
Adds `vehicles` field to ERPNext's Subscription DocType:
- **Field**: vehicles
- **Type**: Table
- **Options**: Subscription Vehicle
- **Insert After**: party

---

## API Reference

### Dashboard APIs

#### `get_dashboard_stats`
Returns dashboard statistics.

```python
@frappe.whitelist()
def get_dashboard_stats(date_range: str = "today") -> dict
```

**Parameters:**
- `date_range`: "today", "week", or "month"

**Returns:**
```json
{
  "today_sessions": 10,
  "completed_today": 7,
  "pending_sessions": 5,
  "revenue_today": 350.00,
  "active_subscriptions": 25,
  "utilization_rate": 75.0,
  "recent_sessions": [...]
}
```

### Session Management APIs

#### `get_wash_session_summary`
Paginated session list with filters.

```python
@frappe.whitelist()
def get_wash_session_summary(filters: dict = None) -> dict
```

**Filter Options:**
- `date_from`, `date_to`: Date range
- `status`: Session status filter
- `customer`: Customer filter
- `wash_bay`: Bay filter
- `assigned_to`: Staff filter
- `limit_start`, `limit_page_length`: Pagination

#### `create_wash_session`
Create new wash session.

```python
@frappe.whitelist()
def create_wash_session(data: dict) -> dict
```

**Required Fields:**
- `customer`: Customer ID
- `vehicle`: Vehicle ID
- `scheduled_date`: Date string

**Optional Fields:**
- `wash_plan`, `subscription`, `wash_bay`, `scheduled_time`, `notes`

#### `update_session_status`
Update session status with validation.

```python
@frappe.whitelist()
def update_session_status(session: str, status: str, notes: str = None) -> dict
```

**Valid Status Transitions:**
- Scheduled → Checked In, Cancelled, No Show
- Checked In → In Progress, Cancelled
- In Progress → Quality Check, Completed, Cancelled
- Quality Check → Completed, In Progress
- Completed → (no transitions)
- Cancelled → Scheduled
- No Show → Scheduled

### Customer & Vehicle APIs

#### `search_customers`
Search customers by name, phone, or email.

```python
@frappe.whitelist()
def search_customers(query: str) -> list
```

#### `get_customer_vehicles`
Get vehicles for a customer with subscription status.

```python
@frappe.whitelist()
def get_customer_vehicles(customer: str) -> list
```

#### `check_vehicle_subscription`
Check if vehicle has active subscription.

```python
@frappe.whitelist()
def check_vehicle_subscription(vehicle: str) -> dict
```

**Returns:**
```json
{
  "has_subscription": true,
  "subscription": "SUB-001",
  "plan": "Premium Plan",
  "valid_until": "2026-12-31"
}
```

#### `get_customer_wash_history`
Get complete wash history for a customer.

```python
@frappe.whitelist()
def get_customer_wash_history(customer: str, limit: int = 50) -> list
```

### Bay Management APIs

#### `get_wash_bay_status`
Get real-time status of all wash bays.

```python
@frappe.whitelist()
def get_wash_bay_status(date: str = None) -> list
```

**Returns:** Array of bay objects with current session details and next scheduled session.

### Reference Data APIs

#### `get_wash_plans`
Get all active wash plans.

```python
@frappe.whitelist()
def get_wash_plans() -> list
```

#### `get_active_subscriptions`
Get all active subscriptions with details.

```python
@frappe.whitelist()
def get_active_subscriptions() -> list
```

---

## Component Library

### Backend Components

#### Python Controllers
Each DocType has a Python controller in `subsi/doctype/{doctype}/{doctype}.py`

#### Hooks (`hooks.py`)
- App configuration
- Scheduled tasks placeholder
- Document events placeholder

### Frontend Components

#### Layout Components

**AppShell** (`components/layout/AppShell.tsx`)
- Responsive sidebar navigation
- Mobile hamburger menu
- Navigation items: Dashboard, Customers, Vehicles, Wash Sessions, Wash Bays, Subscriptions

#### UI Components

**Card** (`components/ui/Card.tsx`)
- Card container with shadow
- CardHeader, CardTitle, CardDescription, CardContent subcomponents

**StatusBadge** (`components/ui/StatusBadge.tsx`)
- Color-coded status indicators
- Supports all session, bay, and payment statuses

#### Utility Functions

**utils.ts** (`lib/utils.ts`)
- `cn()`: Tailwind class merging
- `formatDate()`: Date formatting
- `formatCurrency()`: Currency formatting
- `statusColors`: Status color mappings

### Pages

| Route | Component | Description |
|-------|-----------|-------------|
| / | Dashboard | Stats, recent sessions |
| /customers | CustomerList | Customer grid with search |
| /vehicles | VehicleList | Vehicle grid with search |
| /sessions | SessionList | Session table with filters |
| /bays | BayManagement | Bay status cards |
| /subscriptions | SubscriptionList | Subscription cards |

---

## Deployment Guide

### Prerequisites
- Frappe Framework v15+
- ERPNext (for Subscription module)
- Node.js 18+ (for frontend)

### Installation

1. **Get the app:**
```bash
cd ~/frappe-bench/apps
git clone <subsi-repo-url> subsi
```

2. **Install to site:**
```bash
bench --site <site-name> install-app subsi
bench --site <site-name> migrate
```

### Frontend Build

1. **Navigate to frontend:**
```bash
cd apps/subsi/frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Build for production:**
```bash
npm run build
```

This creates static files in `frontend/dist/` which are served from `/assets/subsi/frontend/`.

### Nginx Configuration

Add the following location block to serve the frontend:

```nginx
location /subsi {
    alias /home/safwan/frappe-bench/apps/subsi/frontend/dist;
    index index.html;
    try_files $uri $uri/ /subsi/index.html;
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Access Control

The app uses Frappe's standard permission system:
- System Manager: Full access to all DocTypes
- Extend `hooks.py` for custom permission rules

### Environment Variables

Frontend uses runtime configuration from Frappe:
- API URL: `window.location.origin`
- Socket port: `window.location.port`

---

## Directory Structure

```
subsi/
├── subsi/
│   ├── api.py              # All whitelisted API methods
│   ├── hooks.py            # Frappe hooks configuration
│   ├── custom/
│   │   └── subscription.json   # Custom fields for ERPNext Subscription
│   └── doctype/
│       ├── wash_session/
│       ├── wash_bay/
│       ├── subsi_vehicle/
│       ├── wash_plan/
│       ├── subscription_vehicle/
│       ├── wash_plan_service/
│       └── wash_bay_equipment/
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css
│   │   ├── lib/
│   │   │   └── utils.ts
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   └── AppShell.tsx
│   │   │   └── ui/
│   │   │       ├── Card.tsx
│   │   │       └── StatusBadge.tsx
│   │   └── pages/
│   │       ├── Dashboard.tsx
│   │       ├── CustomerList.tsx
│   │       ├── VehicleList.tsx
│   │       ├── SessionList.tsx
│   │       ├── BayManagement.tsx
│   │       └── SubscriptionList.tsx
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── tailwind.config.js
├── README.md
└── setup.py
```

---

## Development Workflow

### Adding New API Methods
1. Add to `subsi/api.py`
2. Use `@frappe.whitelist()` decorator
3. Follow existing patterns for validation and error handling

### Adding Frontend Routes
1. Create page component in `frontend/src/pages/`
2. Add route in `frontend/src/App.tsx`
3. Add navigation item in `AppShell.tsx`

### Database Migrations
```bash
bench --site <site-name> migrate
```

---

*Last updated: 2026-04-09*
