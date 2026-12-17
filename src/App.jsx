import { BrowserRouter, Route, Routes } from "react-router-dom";

import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import About from "./pages/About";
import AllIssues from "./pages/AllIssues";
import Home from "./pages/Home";
import IssueDetails from "./pages/IssueDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ReportProblem from "./pages/ReportProblem";

import AdminDashboard from "./admin/AdminDashboard";
import AuthorityDashboard from "./authority/AuthorityDashboard";
import CitizenDashboard from "./citizen/CitizenDashboard";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/issues" element={<AllIssues />} />
        <Route path="/issues/:id" element={<IssueDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<About />} />

        {/* Protected: Report Problem */}
        <Route
          path="/report"
          element={
            <ProtectedRoute allowedRoles={["Citizen", "Admin", "Authority"]}>
              <ReportProblem />
            </ProtectedRoute>
          }
        />

        {/* Citizen Dashboard */}
        <Route
          path="/citizen"
          element={
            <ProtectedRoute allowedRoles={["Citizen"]}>
              <CitizenDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Authority Dashboard */}
        <Route
          path="/authority"
          element={
            <ProtectedRoute allowedRoles={["Authority"]}>
              <AuthorityDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;