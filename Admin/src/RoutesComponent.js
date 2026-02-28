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
import Signup from "./pages/Signup";
import CreateForm from "./pages/CreateForm";
import UserFormManagement from "./pages/UserFormManagement";
import AgencyFormManagement from "./pages/AgencyFormManagement";
import ManagerList from "./pages/ManagerList";
import CreateManager from "./pages/contentmanagement/CreateManager";
import CompanyList from "./pages/CompanyList";
import CreateCompany from "./pages/contentmanagement/CreateCompany";
import ServiceList from "./pages/ServiceList";
import CreateServices from "./pages/contentmanagement/CreateServices";

function RoutesComponent() {
  return (
    <HashRouter>
      <ToastContainer />
      <Routes>
        <Route path="*" element={<NotFound />} />
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgotpassword" element={<ForgetPassword />} />
        <Route path="/resetpassword" element={<ResetPassword />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/create-form" element={<CreateForm />} />

        <Route element={<ProtectedRoutes />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/edit-profile" element={<EditProfile />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/manager/create-manager" element={<CreateManager />} />
          <Route path="/company/create-company" element={<CreateCompany />} />
          <Route path="/service/create-service" element={<CreateServices />} />

          <Route path="/user-leads" element={<UserFormManagement />} />
          <Route path="/agency-leads" element={<AgencyFormManagement />} />
          <Route path="/manager-list" element={<ManagerList />} />
          <Route path="/company" element={<CompanyList />} />
          <Route path="/services" element={<ServiceList />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default RoutesComponent;
