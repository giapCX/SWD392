import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "./context/AppContext";

import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import JobList from "./pages/JobList";
import JobDetail from "./pages/JobDetail";
import ApplicationHistory from "./pages/ApplicationHistory";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Notifications from "./pages/Notifications";
import JobSearch from "./pages/JobSearch";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Header />

        <Routes>
          {/* LOGIN */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* 🔥 redirect sau login */}
          <Route path="/home" element={<Navigate to="/jobs" />} />

          {/* JOB LIST */}


          {/* JOB DETAIL */}
          <Route
            path="/job/:id"
            element={
              <ProtectedRoute>
                <JobDetail />
              </ProtectedRoute>
            }
          />

          {/* HISTORY */}
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <ApplicationHistory />
              </ProtectedRoute>
            }
          />

          {/* NOTIFICATION */}
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />

          {/* PROFILE */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* RECRUITER */}
          <Route
            path="/recruiter"
            element={
              <ProtectedRoute role="recruiter">
                <RecruiterDashboard />
              </ProtectedRoute>
            }
          />

          {/* ADMIN */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/jobs" element={<ProtectedRoute><JobSearch /></ProtectedRoute>} />

          {/* 🔥 tránh trắng trang */}
          <Route
            path="*"
            element={<h2 className="text-center mt-5">404 - Page Not Found</h2>}
          />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
