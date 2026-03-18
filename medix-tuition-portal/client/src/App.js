import React from "react";
import { Routes, Route } from "react-router-dom";
import { AuthState } from "./Context/AuthContext";

// Auth
import Login from "./Auth/Login";
import Register from "./Auth/Register";

// Route Guards
import PrivateRoute from "./Components/Routes/PrivateRoute";
import TeacherRoute from "./Components/Routes/TeacherRoute";
import AdminRoute from "./Components/Routes/AdminRoute";
import AuthenticatedRoute from "./Components/Routes/AuthenticatedRoute";

// Layouts
import StudentLayout from "./Components/StudentLayout";
import TeacherLayout from "./Components/TeacherLayout";
import AdminLayout from "./Components/AdminLayout";

// Student Pages
import StudentDashboard from "./Pages/Student/StudentDashboard";
import FindTeachers from "./Pages/Student/FindTeachers";
import TeacherProfile from "./Pages/Student/TeacherProfile";
import StudentBookings from "./Pages/Student/StudentBookings";
import StudentProfileSettings from "./Pages/Student/StudentProfileSettings";

// Teacher Pages
import TeacherDashboard from "./Pages/Teacher/TeacherDashboard";
import TeacherProfilePage from "./Pages/Teacher/TeacherProfilePage";
import TeacherAvailability from "./Pages/Teacher/TeacherAvailability";
import TeacherBookings from "./Pages/Teacher/TeacherBookings";
import TeacherReviews from "./Pages/Teacher/TeacherReviews";
import TeacherLiveClasses from "./Pages/Teacher/TeacherLiveClasses";

// Live Class
import LiveClass from "./Pages/LiveClass/LiveClass";

// Admin Pages
import AdminDashboard from "./Pages/Admin/AdminDashboard";
import ManageTeachers from "./Pages/Admin/ManageTeachers";
import ManageStudents from "./Pages/Admin/ManageStudents";
import AdminBookings from "./Pages/Admin/AdminBookings";
import ManageSubjects from "./Pages/Admin/ManageSubjects";
import ManageClasses from "./Pages/Admin/ManageClasses";
import ManageNic from "./Pages/Admin/ManageNic";

import "./Styles/Auth.css";

function App() {
  return (
    <AuthState>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Routes */}
        <Route path="/student" element={<PrivateRoute />}>
          <Route element={<StudentLayout />}>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="find-teachers" element={<FindTeachers />} />
            <Route path="teacher/:id" element={<TeacherProfile />} />
            <Route path="bookings" element={<StudentBookings />} />
            <Route path="profile" element={<StudentProfileSettings />} />
          </Route>
        </Route>

        {/* Teacher Routes */}
        <Route path="/teacher" element={<TeacherRoute />}>
          <Route element={<TeacherLayout />}>
            <Route path="dashboard" element={<TeacherDashboard />} />
            <Route path="profile" element={<TeacherProfilePage />} />
            <Route path="availability" element={<TeacherAvailability />} />
            <Route path="bookings" element={<TeacherBookings />} />
            <Route path="reviews" element={<TeacherReviews />} />
            <Route path="live-classes" element={<TeacherLiveClasses />} />
          </Route>
        </Route>

        {/* Live Class Room (full-screen, any authenticated user) */}
        <Route element={<AuthenticatedRoute />}>
          <Route path="/live-class/:roomId" element={<LiveClass />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="teachers" element={<ManageTeachers />} />
            <Route path="students" element={<ManageStudents />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="subjects" element={<ManageSubjects />} />
            <Route path="classes" element={<ManageClasses />} />
            <Route path="nic" element={<ManageNic />} />
          </Route>
        </Route>
      </Routes>
    </AuthState>
  );
}

export default App;
