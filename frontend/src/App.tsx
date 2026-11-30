import { Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { Layout } from './components/layout/Layout'
import { BookingDetailPage } from './pages/BookingDetailPage'
import { BookingNewPage } from './pages/BookingNewPage'
import { BookingsPage } from './pages/BookingsPage'
import { DashboardPage } from './pages/DashboardPage'
import { DestinationDetailPage } from './pages/DestinationDetailPage'
import { DestinationsPage } from './pages/DestinationsPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MyTripsPage } from './pages/MyTripsPage'
import { PackageDetailPage } from './pages/PackageDetailPage'
import { PackagesPage } from './pages/PackagesPage'
import { PlanTripPage } from './pages/PlanTripPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import { TripDetailPage } from './pages/TripDetailPage'

function ScrollToTop() {
  const location = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])
  return null
}

function App() {
  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/destinations" element={<DestinationsPage />} />
        <Route path="/destinations/:id" element={<DestinationDetailPage />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/packages/:id" element={<PackageDetailPage />} />
        <Route path="/plan-trip" element={<PlanTripPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/dashboard"
          element={<ProtectedRoute><DashboardPage /></ProtectedRoute>}
        />
        <Route
          path="/profile"
          element={<ProtectedRoute><ProfilePage /></ProtectedRoute>}
        />
        <Route
          path="/my-trips"
          element={<ProtectedRoute><MyTripsPage /></ProtectedRoute>}
        />
        <Route
          path="/my-trips/:id"
          element={<ProtectedRoute><TripDetailPage /></ProtectedRoute>}
        />
        <Route
          path="/bookings"
          element={<ProtectedRoute><BookingsPage /></ProtectedRoute>}
        />
        <Route
          path="/bookings/new"
          element={<ProtectedRoute><BookingNewPage /></ProtectedRoute>}
        />
        <Route
          path="/bookings/:id"
          element={<ProtectedRoute><BookingDetailPage /></ProtectedRoute>}
        />
        <Route
          path="*"
          element={
            <div className="px-5 py-24 text-center">
              <h1 className="font-serif text-4xl">Page not found</h1>
            </div>
          }
        />
      </Routes>
    </Layout>
  )
}

export default App
