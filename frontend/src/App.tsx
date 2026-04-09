import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { UserProvider } from './contexts/UserContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import AppShell from './components/layout/AppShell'
import Dashboard from './pages/Dashboard'
import CustomerList from './pages/CustomerList'
import CustomerDetail from './pages/CustomerDetail'
import VehicleList from './pages/VehicleList'
import VehicleDetail from './pages/VehicleDetail'
import SessionList from './pages/SessionList'
import SessionCreate from './pages/SessionCreate'
import BayManagement from './pages/BayManagement'
import SubscriptionList from './pages/SubscriptionList'
import InvoiceList from './pages/InvoiceList'
import Settings from './pages/Settings'
import './index.css'

function App() {
  return (
    <BrowserRouter basename="/subsi">
      <UserProvider>
        <ProtectedRoute>
          <Routes>
            <Route path="/" element={<AppShell />}>
              <Route index element={<Dashboard />} />
              <Route path="customers" element={<CustomerList />} />
              <Route path="customers/:name" element={<CustomerDetail />} />
              <Route path="vehicles" element={<VehicleList />} />
              <Route path="vehicles/:name" element={<VehicleDetail />} />
              <Route path="sessions" element={<SessionList />} />
              <Route path="sessions/new" element={<SessionCreate />} />
              <Route path="bays" element={<BayManagement />} />
              <Route path="subscriptions" element={<SubscriptionList />} />
              <Route path="invoices" element={<InvoiceList />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </ProtectedRoute>
      </UserProvider>
    </BrowserRouter>
  )
}

export default App
