import { BrowserRouter, Routes, Route } from 'react-router-dom';

import LandingPage from './pages/LandingPage';
import NotFound from './pages/NotFound';
import NotAuthorized from './pages/NotAuthorized';

import Login from './pages/accounts/Login';
import Register from './pages/accounts/Register';

import PortfolioPage from './pages/portfolio/PortfolioPage';

import MoodBoardList from './pages/studio/MoodBoardList';
import MoodBoardDetail from './pages/studio/MoodBoardDetail';

import BookingDetail from './pages/bookings/BookingDetail';
import BookingsList from './pages/bookings/BookingList';

import ClientDashboard from './pages/dashboards/ClientDashboard';
import DesignerDashboard from './pages/dashboards/DesignerDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';

import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/not-authorized" element={<NotAuthorized />} />

        {/* Studio — any authenticated role (client owner / assigned designer / admin);
            the backend itself enforces per-object visibility (404 if unrelated). */}
        <Route
          path="/studio/moodboards"
          element={
            <ProtectedRoute>
              <MoodBoardList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/studio/moodboards/:id"
          element={
            <ProtectedRoute>
              <MoodBoardDetail />
            </ProtectedRoute>
          }
        />

        {/* Bookings — same pattern, backend enforces the fine-grained rules */}
        <Route
          path="/bookings"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <BookingsList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings/:id"
          element={
            <ProtectedRoute>
              <BookingDetail />
            </ProtectedRoute>
          }
        />

        {/* Dashboards — role-locked */}
        <Route
          path="/dashboards/client"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <ClientDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboards/designer"
          element={
            <ProtectedRoute allowedRoles={['designer']}>
              <DesignerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboards/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}