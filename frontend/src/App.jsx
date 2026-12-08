import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import AppointmentsPage from "./pages/AppointmentsPage.jsx";
import BookingPage from "./pages/BookingPage.jsx";
import ConfirmationPage from "./pages/ConfirmationPage.jsx";
import DoctorsPage from "./pages/DoctorsPage.jsx";
import HomePage from "./pages/HomePage.jsx";

function ProtectedRoute({ children }) {
  const { user, loading, openAuth } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      openAuth("login", { pathname: location.pathname, state: location.state });
    }
  }, [loading, user, openAuth, location.pathname, location.state]);

  if (loading) return <p className="page-shell text-sm text-muted">Loading your account…</p>;
  if (!user) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/doctors" element={<DoctorsPage />} />
        <Route path="/book" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />
        <Route path="/appointments" element={<ProtectedRoute><AppointmentsPage /></ProtectedRoute>} />
        <Route path="/confirmation" element={<ProtectedRoute><ConfirmationPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
