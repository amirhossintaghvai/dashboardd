// src/pages/Stats.tsx

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { useEffect, useState } from "react";
import { FaSpinner, FaRobot, FaTelegramPlane } from "react-icons/fa";
import { LuActivity } from "react-icons/lu";
import PlatformChart from "../components/stats/PlatformChart";
import AnswerTypeChart from "../components/stats/AnswerTypeChart";
import AutomationChart from "../components/stats/AutomationChart";
import apiClient from "../api/apiClient";
import toast, { Toaster } from "react-hot-toast";

interface StatsData {
  platformDistribution: {
    telegram: number;
    bale: number;
    web: number;
  };
  answerTypeDistribution: {
    ai: number;
    smart: number;
  };
  summary: {
    totalMessages: number;
    automationRate: string;
  };
  // اضافه کردن ساختار دیتای نمودار خطی روند گفتگوها بر اساس تایپ جدید کامپوننت
  conversationTrend?: {
    weekly?: Array<{ name: string; value: number }>;
    monthly?: Array<{ name: string; value: number }>;
    yearly?: Array<{ name: string; value: number }>;
  };
}

export default function Stats() {
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/statistics/all");
      setData(response.data);
    } catch (err) {
      console.error("Error loading stats:", err);
      toast.error("خطا در دریافت اطلاعات آمار سرور.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    // FIXED: قفل کردن ارتفاع به اندازه اسکرین و overflow-hidden برای ثابت ماندن همیشگی سایدبار
    <div className="flex flex-col lg:flex-row-reverse select-none dark:bg-zinc-900 h-screen overflow-hidden">
      <Toaster position="top-center" />
      
      {/* سایدبار کاملاً ثابت است و با صفحه حرکت نمی‌کند */}
      <Sidebar />

      {/* FIXED: بخش محتوای اصلی به صورت کاملاً مجزا و ایزوله اسکرول عمودی می‌خورد */}
      <div className="flex flex-col flex-1 md:m-3 h-full overflow-hidden" dir="rtl">
        <Header />

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-6">
          {/* بخش هدر صفحه */}
          <div className="bg-white dark:bg-zinc-800 rounded-3xl p-5 border border-zinc-200/60 dark:border-zinc-700/50 shadow-sm text-right">
            <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-amber-50">
              آمار تحلیل گفتگوها و گزارشات لایو
            </h3>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 font-bold">
              بررسی لحظه‌ای پلتفرم‌های متصل، پیام‌های هوش مصنوعی و نرخ موفقیت اتوماسیون
            </p>
          </div>

          {loading ? (
            <div className="flex flex-col justify-center items-center h-64 space-y-3">
              <FaSpinner className="animate-spin text-4xl text-purple-600" />
              <p className="text-zinc-400 dark:text-zinc-500 text-xs font-bold">در حال دریافت داده‌های آماری...</p>
            </div>
          ) : data ? (
            <>
              {/* کادرهای بالای آمار تجمیعی */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-white dark:bg-zinc-800 p-5 rounded-3xl border border-zinc-200/60 dark:border-zinc-700/50 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-14 bg-purple-50 dark:bg-purple-950/40 rounded-2xl flex items-center justify-center text-purple-600 shrink-0">
                    <FaTelegramPlane size={24} />
                  </div>
                  <div className="text-right">
                    <h4 className="text-xs font-bold text-zinc-400">کل پیام‌های پردازش شده</h4>
                    <p className="text-xl font-black text-zinc-800 dark:text-white mt-1">{data?.summary?.totalMessages || 0}</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-zinc-800 p-5 rounded-3xl border border-zinc-200/60 dark:border-zinc-700/50 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-14 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0">
                    <FaRobot size={24} />
                  </div>
                  <div className="text-right">
                    <h4 className="text-xs font-bold text-zinc-400">کل پاسخ‌های هوش مصنوعی</h4>
                    <p className="text-xl font-black text-zinc-800 dark:text-white mt-1">{data?.answerTypeDistribution?.ai || 0}</p>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-[#C85CFF] to-[#a240d6] text-white p-5 rounded-3xl shadow-md flex items-center gap-4">
                  <div className="w-12 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-white shrink-0">
                    <LuActivity size={24} />
                  </div>
                  <div className="text-right">
                    <h4 className="text-xs font-bold text-purple-100">نرخ اتوماسیون موفق ربات</h4>
                    <p className="text-xl font-black mt-1">{data?.summary?.automationRate || "100%"}</p>
                  </div>
                </div>
              </div>

              {/* رندر هر ۳ چارت در لایوت حرفه‌ای دشبورد */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <PlatformChart data={data.platformDistribution} />
                
                {/* FIXED: پاس دادن ساختار صحیح دیتای خطی روند گفتگوها به چارت جدید بدون بروز ارور بیلد */}
                <AnswerTypeChart data={data.conversationTrend} />
                
                <AutomationChart data={data.answerTypeDistribution} />
              </div>
            </>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-zinc-800 rounded-3xl">
              <p className="text-zinc-400 dark:text-zinc-500 text-xs font-bold">هیچ دیتای آماری ثبت نشده است.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}