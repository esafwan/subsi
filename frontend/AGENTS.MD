# Subsi Frontend - React SPA Documentation

## Overview

React-based Single Page Application (SPA) for the Subsi car wash management system. Built with Vite, React 19, TypeScript, and Tailwind CSS.

---

## Tech Stack

| Category | Technology | Version |
|----------|------------|---------|
| Framework | React | 19.0.0 |
| Language | TypeScript | ~5.7.2 |
| Build Tool | Vite | 6.1.0 |
| Routing | react-router-dom | 5.3.4 |
| Data Fetching | frappe-react-sdk | 1.10.0 |
| State Management | @tanstack/react-query | 5.66.0 |
| Styling | Tailwind CSS | 3.4.17 |
| UI Utilities | class-variance-authority | 0.7.0 |
| Class Merging | clsx + tailwind-merge | Latest |
| Icons | lucide-react | 0.475.0 |
| Notifications | sonner | 1.7.4 |

---

## Project Structure

```
frontend/
├── src/
│   ├── App.tsx              # Main app with router
│   ├── main.tsx             # Entry point with providers
│   ├── index.css            # Global styles + Tailwind
│   ├── lib/
│   │   └── utils.ts         # Utility functions (cn, formatters)
│   ├── components/
│   │   ├── layout/
│   │   │   └── AppShell.tsx # Sidebar + layout
│   │   └── ui/
│   │       ├── Card.tsx     # Card component suite
│   │       └── StatusBadge.tsx  # Status indicator
│   └── pages/
│       ├── Dashboard.tsx    # Dashboard stats
│       ├── CustomerList.tsx # Customer grid
│       ├── VehicleList.tsx  # Vehicle grid
│       ├── SessionList.tsx  # Session table
│       ├── BayManagement.tsx # Bay status cards
│       └── SubscriptionList.tsx # Subscription cards
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
└── index.html
```

---

## Component Library

### Layout Components

#### AppShell
```tsx
// components/layout/AppShell.tsx
interface AppShellProps {
  children: ReactNode
}
```

**Features:**
- Responsive sidebar (hidden on mobile)
- Mobile overlay with hamburger menu
- Navigation highlighting based on current route
- 6 navigation items with icons

**Navigation Items:**
| Name | Path | Icon |
|------|------|------|
| Dashboard | / | LayoutDashboard |
| Customers | /customers | Users |
| Vehicles | /vehicles | Car |
| Wash Sessions | /sessions | Calendar |
| Wash Bays | /bays | Store |
| Subscriptions | /subscriptions | CreditCard |

### UI Components

#### Card
```tsx
// components/ui/Card.tsx
interface CardProps {
  children: ReactNode
  className?: string
}

export function Card({ children, className }: CardProps)
export function CardHeader({ children, className }: CardProps)
export function CardTitle({ children, className }: CardProps)
export function CardDescription({ children, className }: CardProps)
export function CardContent({ children, className }: CardProps)
```

**Usage:**
```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
</Card>
```

#### StatusBadge
```tsx
// components/ui/StatusBadge.tsx
interface StatusBadgeProps {
  status: string
  className?: string
}
```

**Supported Statuses:**
- Session: Scheduled, Checked In, In Progress, Quality Check, Completed, Cancelled, No Show
- Bay: Available, In Use, Maintenance, Out of Order
- Payment: Pending, Paid, Waived, Failed

### Utility Functions

#### cn() - Class Name Merging
```tsx
// lib/utils.ts
export function cn(...inputs: ClassValue[]): string
```
Combines clsx and tailwind-merge for conditional class handling.

#### formatDate()
```tsx
export function formatDate(date: string): string
// Returns: "Jan 1, 2026"
```

#### formatCurrency()
```tsx
export function formatCurrency(amount: number, currency: string = 'AED'): string
// Returns: "AED 100.00"
```

#### statusColors
```tsx
export const statusColors: Record<string, string>
// Maps status strings to Tailwind color classes
```

---

## Page Components

### Dashboard
**Path:** `/`
**API:** `subsi.subsi.api.get_dashboard_stats`

**Features:**
- 4 stat cards: Today's Sessions, Revenue, Active Subscriptions, Bay Utilization
- Recent Sessions table (last 10)
- Loading states with "-" placeholders

**Stats Displayed:**
| Stat | Icon | Subtitle |
|------|------|----------|
| Today's Sessions | Calendar | X completed |
| Revenue Today | DollarSign | AED |
| Active Subscriptions | Users | customers |
| Bay Utilization | Car | X% in use |

### CustomerList
**Path:** `/customers`
**API:** `useFrappeGetDocList('Customer')`

**Features:**
- Search by name, phone, or email
- Customer cards with contact info
- Total count display

### VehicleList
**Path:** `/vehicles`
**API:** `useFrappeGetDocList('Subsi Vehicle')`

**Features:**
- Search by plate, make, or model
- Vehicle cards with plate, make/model, type
- Car icon per vehicle

### SessionList
**Path:** `/sessions`
**API:** `subsi.subsi.api.get_wash_session_summary`

**Features:**
- Search by customer or plate
- Status filter dropdown
- Full table with: Session, Customer, Vehicle, Bay, Date/Time, Status, Payment, Amount

### BayManagement
**Path:** `/bays`
**API:** `subsi.subsi.api.get_wash_bay_status`

**Features:**
- Bay cards with status color coding
- Current session details (if in use)
- Next scheduled session preview
- Today's session count per bay

### SubscriptionList
**Path:** `/subscriptions`
**API:** `subsi.subsi.api.get_active_subscriptions`

**Features:**
- Subscription cards with customer info
- Start/end dates
- Linked vehicles list
- Plan name display

---

## Data Fetching

### Frappe React SDK Hooks

#### useFrappeGetCall
```tsx
const { data, isLoading, error } = useFrappeGetCall<ResponseType>(
  'subsi.subsi.api.method_name',
  { params }
)
```

#### useFrappeGetDocList
```tsx
const { data, isLoading } = useFrappeGetDocList<DocType>(
  'DocType Name',
  { fields: [...], filters: {...}, limit: 100 }
)
```

### React Query Configuration
```tsx
// main.tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,        // 30 seconds
      refetchOnWindowFocus: true,
    },
  },
})
```

---

## Routing

```tsx
// App.tsx
<BrowserRouter basename="/subsi">
  <Routes>
    <Route path="/" element={<AppShell />}>
      <Route index element={<Dashboard />} />
      <Route path="customers" element={<CustomerList />} />
      <Route path="vehicles" element={<VehicleList />} />
      <Route path="sessions" element={<SessionList />} />
      <Route path="bays" element={<BayManagement />} />
      <Route path="subscriptions" element={<SubscriptionList />} />
    </Route>
  </Routes>
</BrowserRouter>
```

---

## Styling

### Tailwind Configuration
- Uses standard Tailwind CSS v3
- Colors: Gray scale primary, status-based accents
- Responsive breakpoints: sm, md, lg, xl

### Common Patterns
```tsx
// Card styling
className="rounded-lg border bg-card text-card-foreground shadow-sm"

// Responsive grid
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"

// Status colors (from statusColors object)
bg-blue-100 text-blue-800   // Scheduled
bg-green-100 text-green-800 // Completed/Available/Paid
bg-orange-100 text-orange-800 // In Progress/In Use
bg-red-100 text-red-800     // Cancelled/Out of Order
```

---

## Build Configuration

### Vite Config
```ts
// vite.config.ts
export default {
  plugins: [react()],
  base: '/assets/subsi/frontend/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
}
```

### Build Commands
```bash
npm run dev      # Development server
npm run build    # Production build
npm run lint     # ESLint check
npm run preview  # Preview production build
```

### Production Build Output
- Static files: `frontend/dist/`
- Base path: `/assets/subsi/frontend/`
- Entry: `index.html`

---

## Integration with Frappe

### FrappeProvider Setup
```tsx
<FrappeProvider
  url={window.location.origin}
  socketPort={window.location.port}
>
  <App />
</FrappeProvider>
```

### Authentication
- Uses Frappe session cookies
- CSRF token automatically handled by frappe-react-sdk
- No additional auth setup required

### API Endpoints
All backend APIs are in `subsi.subsi.api` module:
- `get_dashboard_stats`
- `get_wash_session_summary`
- `get_wash_bay_status`
- `get_active_subscriptions`
- `search_customers`
- `get_customer_vehicles`
- `get_customer_wash_history`
- `check_vehicle_subscription`
- `get_wash_plans`
- `create_wash_session`
- `update_session_status`

---

## Development Guide

### Adding a New Page

1. **Create component** in `src/pages/NewPage.tsx`
2. **Add route** in `src/App.tsx`
3. **Add navigation** in `src/components/layout/AppShell.tsx`
4. **Add icon import** from `lucide-react`

### Adding a New API Call

1. Define response interface
2. Use `useFrappeGetCall` or `useFrappeGetDocList`
3. Handle loading and error states
4. Implement data display

Example:
```tsx
interface ApiResponse {
  message: {
    items: Array<{ id: string; name: string }>
  }
}

const { data, isLoading } = useFrappeGetCall<ApiResponse>(
  'subsi.subsi.api.method_name',
  { param1: value1 }
)
```

---

## Deployment

### Build Process
```bash
cd apps/subsi/frontend
npm ci
npm run build
```

### Nginx Configuration
```nginx
location /subsi {
    alias /path/to/frappe-bench/apps/subsi/frontend/dist;
    index index.html;
    try_files $uri $uri/ /subsi/index.html;
    
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Important Notes
- Always use `basename="/subsi"` in BrowserRouter
- Build with `--base=/assets/subsi/frontend/`
- Ensure `try_files` includes `/subsi/index.html` for SPA routing

---

*Last updated: 2026-04-09*
