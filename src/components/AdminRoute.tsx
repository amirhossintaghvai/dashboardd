import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { FaSpinner } from "react-icons/fa";

// FIX: Define the user dashboard URL
const USER_DASHBOARD_URL = "https://dashboard.hootibot.ir";

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-zinc-900">
        <FaSpinner className="animate-spin text-purple-500 text-4xl" />
      </div>
    );
  }

  // CRITICAL FIX: If user is NOT admin, redirect to the user dashboard URL entirely.
  // This handles the domain separation logic you requested.
  if (!user || user.role !== 'admin') {
    // If the current domain is NOT the user domain, perform a hard redirect
    if (window.location.origin !== USER_DASHBOARD_URL) {
      window.location.href = USER_DASHBOARD_URL;
      return null; // Stop rendering here
    }
    // If we are already on the user domain, redirect internally to the root
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}