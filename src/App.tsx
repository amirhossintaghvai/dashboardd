// src/App.tsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useUser } from "./context/UserContext"; 
import { SidebarProvider } from "./context/SidebarContext"; // FIXED: کانتکست جدید سایدبار تزریق شد
import ProgressBar from "./components/Progressbar";
import ChatBox from "./components/ChatBox";
import { FaSpinner } from "react-icons/fa";

// --- Page Imports ---
import Dashboard from "./pages/Dashboard";
import Connect from "./pages/Connect";
import Guide from "./pages/Guide";
import Setting from "./pages/Setting";
import Checkout from "./pages/Checkout";
import Subscribtion from "./pages/Subscribtion";
import Tickets from "./pages/Tickets";
import Announcement from "./pages/Announcement";
import Stats from "./pages/Stats";
import LoginPage from "./pages/Login";
import RegisterPage from "./pages/Register";
import VerifyAccount from "./pages/VerifyAccount";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import PromptSetup from "./pages/PromptSetup";
import DatabaseSetup from "./pages/DatabaseSetup";

const ADMIN_PANEL_URL = "https://dashboard.hootibot.ir/admin";

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useUser();
  const token = localStorage.getItem("authToken");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-zinc-900">
        <FaSpinner className="animate-spin text-purple-600 text-3xl" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useUser();
  const token = localStorage.getItem("authToken");

  if (loading) return null; 

  if (token && user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const DomainRedirector = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useUser();

  useEffect(() => {
    if (!loading && user && user.role === 'admin') {
      const token = localStorage.getItem("authToken");
      if (token) {
        window.location.href = `${ADMIN_PANEL_URL}?token=${token}`;
      }
    }
  }, [user, loading]);

  if (loading) return null; 
  if (user && user.role === 'admin') return null; 

  return <>{children}</>;
};

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const { user } = useUser();
  return (
    <>
      {user && <ProgressBar />}
      {user && <ChatBox />} {/* FIXED: چت باکس اطلاعات وضعیت را مستقیم از کانتکست می‌گیرد */}
      {children}
    </>
  );
};

function App() {
  return (
    <Router>
      <DomainRedirector>
        {/* FIXED: مهار کل سیستم با پرووایدر سایدبار برای حل ارورهای تایپ و پروپس کامپوننت‌ها */}
        <SidebarProvider>
          <MainLayout>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
              <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
              <Route path="/verify-account" element={<PublicRoute><VerifyAccount /></PublicRoute>} />

              {/* Protected Routes */}
              {/* FIXED: به هیچ‌کدام از روت‌ها پروپس اضافی پاس داده نمی‌شود تا ساختار اصلی بیلد حفظ شود */}
              <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
              <Route path="/subscribtion" element={<PrivateRoute><Subscribtion /></PrivateRoute>} />
              <Route path="/connect" element={<PrivateRoute><Connect /></PrivateRoute>} />
              <Route path="/guide" element={<PrivateRoute><Guide /></PrivateRoute>} />
              <Route path="/setting" element={<PrivateRoute><Setting /></PrivateRoute>} />
              <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
              <Route path="/tickets" element={<PrivateRoute><Tickets /></PrivateRoute>} />
              <Route path="/announcement" element={<PrivateRoute><Announcement /></PrivateRoute>} />
              <Route path="/stats" element={<PrivateRoute><Stats /></PrivateRoute>} />
              <Route path="/payment-success" element={<PrivateRoute><PaymentSuccess /></PrivateRoute>} />
              <Route path="/payment-failed" element={<PrivateRoute><PaymentFailed /></PrivateRoute>} />
              <Route path="/prompt-setup" element={<PromptSetup />} />
              <Route path="/database-setup" element={<DatabaseSetup />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MainLayout>
        </SidebarProvider>
      </DomainRedirector>
    </Router>
  );
}

export default App;