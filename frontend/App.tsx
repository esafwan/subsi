import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { UserProvider } from './contexts/UserContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import AppShell from './components/layout/AppShell'
import Dashboard from './pages/Dashboard'
import CustomerList from './pages/CustomerList'
import VehicleList from './pages/VehicleList'
import SessionList from './pages/SessionList'
import BayManagement from './pages/BayManagement'
import SubscriptionList from './pages/SubscriptionList'
import './index.css'

function App() {
  return (
    <BrowserRouter basename="/subsi">
      <UserProvider>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppShell>
                  <Dashboard />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customers"
            element={
              <ProtectedRoute>
                <AppShell>
                  <CustomerList />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/vehicles"
            element={
              <ProtectedRoute>
                <AppShell>
                  <VehicleList />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/sessions"
            element={
              <ProtectedRoute>
                <AppShell>
                  <SessionList />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/bays"
            element={
              <ProtectedRoute>
                <AppShell>
                  <BayManagement />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/subscriptions"
            element={
              <ProtectedRoute>
                <AppShell>
                  <SubscriptionList />
                </AppShell>
              </ProtectedRoute>
            }
          />
        </Routes>
      </UserProvider>
    </BrowserRouter>
  )
}

export default App
