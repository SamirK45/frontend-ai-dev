import { Route, Routes, BrowserRouter } from "react-router-dom";
import Login from "../screens/Login";
import Register from "../screens/Register";
import Dashboard from "../screens/Dashboard";
import Project from "../screens/Project";
import UserAuth from "../auth/UserAuth";
import VerifyCode from "../screens/VerifyCode";
import Landing from "../screens/Landing";
import ForgotPassword from "../screens/ForgotPassword";
import Settings from "../screens/ProjectHomeNavbar/settings";
import Profile from "../screens/ProjectHomeNavbar/Profile";
const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/home"
          element={
            <UserAuth>
              <Dashboard />
            </UserAuth>
          }
        />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/project"
          element={
            <UserAuth>
              <Project />
            </UserAuth>
          }
        />
        <Route path="/verify-email" element={<VerifyCode />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/profile-settings"
          element={
            <UserAuth>
              <Settings />
            </UserAuth>
          }
        />
        <Route
          path="/profile"
          element={
            <UserAuth>
              <Profile />
            </UserAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
