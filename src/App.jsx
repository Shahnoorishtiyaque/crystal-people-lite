import { Navigate, Route, Routes } from "react-router-dom";
import EmployeeDashboard from "@/pages/EmployeeDashboard.jsx";
import LoginPage from "@/pages/LoginPage.jsx";
import ManagerDashboard from "@/pages/ManagerDashboard.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/manager" element={<ManagerDashboard />} />
      <Route path="/employee" element={<EmployeeDashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
