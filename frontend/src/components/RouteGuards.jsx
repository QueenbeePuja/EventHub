import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import Layout from "./Layout";

function FullPageMessage({ children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 text-slate-300">
      {children}
    </div>
  );
}

/** Only logged-in users may see the page; everyone else goes to /login. */
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageMessage>Loading...</FullPageMessage>;
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

/** Login and register pages: logged-in users are sent to the dashboard. */
export function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageMessage>Loading...</FullPageMessage>;
  if (user) return <Navigate to="/" replace />;
  return children;
}
/** Only admins may see the page; normal users go back to the events page. */
export function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageMessage>Loading...</FullPageMessage>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;
  return <Layout>{children}</Layout>;
}
