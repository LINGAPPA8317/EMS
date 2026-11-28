import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardPage from '../pages/DashboardPage';
import HomePage from '../pages/HomePage';
import UsersManagementPage from '../pages/admin/UsersManagementPage';
import ChangePasswordPage from '../pages/auth/ChangePasswordPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import LoginPage from '../pages/auth/LoginPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';
import SignupPage from '../pages/auth/SignupPage';
import AddEmployeePage from '../pages/employees/AddEmployeePage';
import EditEmployeePage from '../pages/employees/EditEmployeePage';
import EmployeeDetailsPage from '../pages/employees/EmployeeDetailsPage';
import EmployeesListPage from '../pages/employees/EmployeesListPage';
import MyProfilePage from '../pages/employees/MyProfilePage';
import MyAttendancePage from '../pages/attendance/MyAttendancePage';
import AdminAttendancePage from '../pages/attendance/AdminAttendancePage';
import ApplyLeavePage from '../pages/leaves/ApplyLeavePage';
import MyLeavesPage from '../pages/leaves/MyLeavesPage';
import AdminLeavesPage from '../pages/leaves/AdminLeavesPage';
import ReportsPage from '../pages/reports/ReportsPage';
import { ROLES } from '../utils/roles';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Authentication Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/register" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Authenticated Routes (All Roles) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/my-profile" element={<MyProfilePage />} />
          <Route path="/my-attendance" element={<MyAttendancePage />} />
          <Route path="/my-leaves" element={<MyLeavesPage />} />
          <Route path="/apply-leave" element={<ApplyLeavePage />} />
          <Route path="/change-password" element={<ChangePasswordPage />} />
          <Route path="/system-health" element={<HomePage />} />

          {/* Admin & HR Routes */}
          <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.HR]} />}>
            <Route path="/admin/attendance" element={<AdminAttendancePage />} />
            <Route path="/admin/leaves" element={<AdminLeavesPage />} />
            <Route path="/admin/reports" element={<ReportsPage />} />
          </Route>

          {/* Admin-Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path="/admin/users" element={<UsersManagementPage />} />
            <Route path="/admin/employees" element={<EmployeesListPage />} />
            <Route path="/admin/employees/new" element={<AddEmployeePage />} />
            <Route path="/admin/employees/:id" element={<EmployeeDetailsPage />} />
            <Route path="/admin/employees/:id/edit" element={<EditEmployeePage />} />
          </Route>
        </Route>
      </Route>

      {/* Default & Fallback Redirects */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
