// src/components/setting/Devices.tsx

import { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { FiMonitor, FiSmartphone, FiGlobe, FiClock, FiLogOut, FiLoader } from "react-icons/fi"; 
import { format } from "date-fns-jalali"; 

interface Session {
  id: number;
  userId: string;
  device: string; 
  ipAddress: string;
  loginTime: string; 
  logoutTime?: Date | null;
}

const parseDevice = (ua: string): { name: string, icon: React.ReactNode } => {
    if (!ua) return { name: "دستگاه ناشناس", icon: <FiMonitor className="text-gray-500 dark:text-gray-400" /> };
    
    const lowerUa = ua.toLowerCase();
    
    let os = "سیستم عامل ناشناس";
    if (lowerUa.includes("windows")) os = "Windows";
    else if (lowerUa.includes("mac os")) os = "Mac OS";
    else if (lowerUa.includes("android")) os = "Android";
    else if (lowerUa.includes("iphone") || lowerUa.includes("ipad")) os = "iOS";
    else if (lowerUa.includes("linux")) os = "Linux";

    let browser = "مرورگر ناشناس";
    let icon = <FiMonitor className="text-[#C85CFF]" />;

    if (lowerUa.includes("firefox/")) {
        browser = "Firefox";
        icon = <FiGlobe className="text-orange-500" />;
    } else if (lowerUa.includes("edg/")) {
        browser = "Edge";
        icon = <FiGlobe className="text-cyan-500" />;
    } else if (lowerUa.includes("chrome/") && !lowerUa.includes("edg/")) {
        browser = "Chrome";
        icon = <FiGlobe className="text-green-500" />;
    } else if (lowerUa.includes("safari/") && !lowerUa.includes("chrome/") && !lowerUa.includes("edg/")) {
        browser = "Safari";
        icon = <FiGlobe className="text-blue-500" />;
    }

    if (os === "Android" || os === "iOS") {
         icon = <FiSmartphone className="text-[#C85CFF]" />;
         if (browser === "مرورگر ناشناس") return { name: os, icon };
    }
    
    return { name: `${browser} روی ${os}`, icon };
};

const formatLoginTime = (dateString: string) => {
  try {
    return format(new Date(dateString), "yyyy/MM/dd - HH:mm");
  } catch (error) {
    return "تاریخ نامعتبر";
  }
};

export default function Devices() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSessionId, setLoadingSessionId] = useState<number | null>(null);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<Session[]>("/setting/devices");
      setSessions(response.data || []);
    } catch (err) {
      console.error("خطا در دریافت دستگاه‌ها:", err);
      toast.error("خطا در دریافت لیست دستگاه‌ها.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []); 

  const handleLogoutSession = async (sessionId: number) => {
    if (!window.confirm("آیا از خروج این نشست مطمئن هستید؟")) {
      return;
    }
    
    setLoadingSessionId(sessionId);
    try {
      await apiClient.delete(`/setting/devices/${sessionId}`);
      toast.success("نشست با موفقیت خارج شد.");
      setSessions(prev => prev.filter(s => s.id !== sessionId));
    } catch (err) {
      console.error("خطا در خروج نشست:", err);
      toast.error("خطا در خروج نشست.");
    } finally {
      setLoadingSessionId(null);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white dark:bg-zinc-800 rounded-3xl p-6 md:p-8 shadow-xl border border-gray-100 dark:border-zinc-700/40 transition-colors duration-300">
      <Toaster position="top-center" />
      
      <div className="flex flex-col items-center mb-8">
        <div className="p-4 bg-purple-50 dark:bg-zinc-700/50 rounded-2xl text-[#C85CFF] mb-4">
          <FiMonitor size={32} />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          نشست‌های فعال
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 text-center px-4">
          دستگاه‌هایی که در حال حاضر به حساب کاربری شما متصل هستند.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-16">
          <FiLoader className="animate-spin text-[#C85CFF] text-3xl" />
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.length > 0 ? (
            sessions.map((session) => {
              const deviceInfo = parseDevice(session.device);

              return (
                <div
                  key={session.id}
                  className="group border border-gray-100 dark:border-zinc-700/50 rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-center transition-all duration-300 hover:shadow-md hover:border-[#C85CFF]/30 bg-gray-50/50 dark:bg-zinc-900/40 gap-4"
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className="p-3 bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-gray-100 dark:border-zinc-700">
                      <span className="text-2xl">{deviceInfo.icon}</span> 
                    </div>
                    
                    <div className="flex flex-col min-w-0 gap-1">
                      <p className="font-bold text-gray-900 dark:text-gray-100 text-sm md:text-base">
                        {deviceInfo.name} 
                      </p>
                      <div className="flex items-center gap-3 text-xs font-medium">
                        <span className="text-gray-500 dark:text-gray-400 px-2 py-0.5 bg-gray-200/50 dark:bg-zinc-800 rounded-md">
                          IP: {session.ipAddress}
                        </span>
                        <span className="text-gray-400 dark:text-gray-500 flex items-center gap-1">
                          <FiClock size={12} />
                          {formatLoginTime(session.loginTime)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleLogoutSession(session.id)}
                    disabled={loadingSessionId === session.id}
                    className="w-full sm:w-auto flex-shrink-0 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-500 hover:text-white dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-600 dark:hover:text-white transition-all duration-200 text-sm font-bold disabled:opacity-50 cursor-pointer"
                  >
                    {loadingSessionId === session.id ? (
                      <FiLoader className="animate-spin text-lg" />
                    ) : (
                      <FiLogOut className="text-lg" />
                    )}
                    خروج
                  </button>
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 bg-gray-50/50 dark:bg-zinc-900/40 rounded-2xl border border-dashed border-gray-200 dark:border-zinc-700/50">
              <p className="text-gray-500 dark:text-gray-400 font-medium">
                هیچ نشست فعالی به جز دستگاه فعلی شما وجود ندارد.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}