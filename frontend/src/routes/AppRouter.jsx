import { BrowserRouter, Routes, Route } from "react-router-dom";

import PublicLayout from "../components/PublicLayout";
import Home from "../pages/Home";
import Dashboard from "../pages/Dashboard";
import ReportIssue from "../pages/ReportIssue";
import TrackComplaint from "../pages/TrackComplaint";
import About from "../pages/About";
import Contact from "../pages/Contact";
import AccessPage from "../pages/AccessPage";
import AdminDashboard from "../pages/AdminDashboard";
import AdminComplaintDetails from "../pages/AdminComplaintDetails";
import ComplaintDetails from "../pages/ComplaintDetails";
import AdminRoute from "../components/AdminRoute";

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Pages that use the shared navbar */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/report" element={<ReportIssue />} />
          <Route path="/track" element={<TrackComplaint />} />
          <Route path="/complaints/:id" element={<ComplaintDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
        </Route>

        {/* Pages without the shared navbar */}
        <Route path="/login" element={<AccessPage />} />
        <Route path="/register" element={<AccessPage initialTab="signup" />} />
        <Route path="/access" element={<AccessPage />} />
        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/complaint/:id"
          element={
            <AdminRoute>
              <AdminComplaintDetails />
            </AdminRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;