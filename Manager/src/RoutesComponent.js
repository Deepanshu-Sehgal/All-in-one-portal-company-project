import React from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import ProtectedRoutes from "./components/ProtectedRoutes";
import ForgetPassword from "./pages/ForgetPassword";
import ResetPassword from "./pages/ResetPassword";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import ChangePassword from "./pages/ChangePassword";
import NotFound from "./components/NotFound";
import { ToastContainer } from "react-toastify";
import UserFormManagement from "./pages/UserFormManagement";
import GetLeads from "./pages/GetLeads";
import Categories from "./pages/Categories";
import Services from "./pages/Services";

function RoutesComponent() {
  return (
    <HashRouter>
      <ToastContainer />
      <Routes>
        {/* Public Routes */}
        <Route path="*" element={<NotFound />} />
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgotpassword" element={<ForgetPassword />} />
        <Route path="/resetpassword" element={<ResetPassword />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoutes />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/edit-profile" element={<EditProfile />} />
          <Route path="/change-password" element={<ChangePassword />} />

          <Route path="/get-leads" element={<GetLeads />} />
          <Route path="/category" element={<Categories />} />
          <Route path="/service" element={<Services />} />

        </Route>
      </Routes>
    </HashRouter>
  );
}

export default RoutesComponent;
