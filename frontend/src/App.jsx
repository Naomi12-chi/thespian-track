import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import Productions from "./pages/Productions";
import CreateProduction from "./pages/CreateProduction";
import "./App.css";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Rehearsals from "./pages/Rehearsals";
import CreateRehearsal from "./pages/createRehearsal";
import EditRehearsal from "./pages/EditRehearsal";
import ProductionDetails from "./pages/productionDetails";
import Attendance from "./pages/Attendance";
import Announcements from "./pages/Announcements";
import MyAttendance from "./pages/MyAttendance";
import MyAnnouncements from "./pages/MyAnnouncements";
import AnnouncementDetail from "./pages/AnnouncementDetail";
import ProductionMembers from "./pages/ProductionMembers";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/signIn" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Protected Application Pages with Sidebar Layout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/productions" element={<Productions />} />
              <Route path="/productions/create" element={<CreateProduction />} />
              <Route
                path="/productions/:productionId"
                element={<ProductionDetails />}
              />
              <Route
                path="/productions/:productionId/members"
                element={<ProductionMembers />}
              />
              <Route
                path="/productions/:productionId/rehearsals"
                element={<Rehearsals />}
              />
              <Route
                path="/productions/:productionId/rehearsals/create"
                element={<CreateRehearsal />}
              />
              <Route
                path="/productions/:productionId/rehearsals/:rehearsalId/edit"
                element={<EditRehearsal />}
              />
              <Route
                path="/productions/:productionId/attendance"
                element={<Attendance />}
              />
            <Route
              path="/productions/:productionId/announcements"
              element={<Announcements />}
            />
            <Route
              path="/productions/:productionId/announcements/:announcementId"
              element={<AnnouncementDetail />}
            />
              <Route path="/rehearsals" element={<Rehearsals />} />
              <Route path="/rehearsals/create" element={<CreateRehearsal />} />
              <Route path="/attendance" element={<MyAttendance />} />
              <Route path="/announcements" element={<MyAnnouncements />} />
            </Route>
          </Route>
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
