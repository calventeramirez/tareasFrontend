import PrivateRoute from "../components/Auth/PrivateRoute";
import Dashboard from "../components/Auth/Dashboard";

export default function DashboardRoute() {
  return (
    <PrivateRoute>
      <Dashboard />
    </PrivateRoute>
  );
}

