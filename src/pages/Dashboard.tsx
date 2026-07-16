// src/pages/Dashboard.tsx

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { TbPrompt } from "react-icons/tb";
import { BsDatabase, BsTable } from "react-icons/bs";
import { FaPlay, FaSpinner, FaPlus, FaTrash, FaToggleOn, FaToggleOff, FaSave } from "react-icons/fa";
import { AiOutlineBarChart } from "react-icons/ai";
import { RiHistoryLine } from "react-icons/ri";
import { useEffect, useState } from "react";
import { IoCalendarNumber } from "react-icons/io5";
import { FaClock } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { LuMonitorDot, LuCpu, LuMessageSquare } from "react-icons/lu"; 
import toast, { Toaster } from "react-hot-toast";
import apiClient from "../api/apiClient";
import { useUser } from "../context/UserContext";

interface SmartReplyRule {
  keywords: string;
  actionType: "auto_respond" | "no_respond";
  responseType: "text" | "media";
  responseText: string;
  mediaFile: File | null;
  mediaPreviewUrl?: string;
}

export default function Dashboard() {
  const [time, setTime] = useState(new Date());
  const { user } = useUser();

  const [remainingDays, setRemainingDays] = useState<number | string>("...");
  const [apiLoading, setApiLoading] = useState(false);
  
  const [monitoring, setMonitoring] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [monitoringTokenId, setMonitoringTokenId] = useState("");

  const [smartReplyModal, setSmartReplyModal] = useState(false);
  const [rules, setRules] = useState<SmartReplyRule[]>([
    { keywords: "", actionType: "auto_respond", responseType: "text", responseText: "", mediaFile: null }
  ]);

  const [welcomeModal, setWelcomeModal] = useState(false);
  const [isWelcomeActive, setIsWelcomeActive] = useState(false);
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [welcomeLoading, setWelcomeLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  
  useEffect(() => {
    if (user && user.id) {
      const fetchRemainingDays = async () => {
        try {
          const response = await apiClient.get(`/payment/remaining`); 
          if (response.data && typeof response.data.daysLeft !== 'undefined') {
            setRemainingDays(response.data.daysLeft);
          } else {
            setRemainingDays(0);
          }
        } catch (err) {
          console.error("Error fetching remaining days:", err);
          setRemainingDays("N/A");
        }
      };
      fetchRemainingDays();
    }
  }, [user]);

  const closeModal = () => {
    setMonitoring(false);
    setIsPlaying(false);
    setSmartReplyModal(false);
    setWelcomeModal(false); 
  };

  const handleActivateMonitoring = async () => {
    if (!monitoringTokenId.trim()) {
      toast.error("وارد کردن شناسه عددی کاربر الزامی است.");
      return;
    }
    setApiLoading(true);
    try {
      // این بخش فرانت کاملاً آماده است تا بعداً منطق ذخیره در DB بک‌اند رو براش بنویسیم
      const response = await apiClient.post("/platforms/connect/monitoring", {
        tokenId: monitoringTokenId.trim()
      });

      if (response.data?.status === "ok") {
        toast.success(response.data?.message || "اتصال مانیتورینگ ربات با موفقیت تایید شد");
        setMonitoring(false);
        setMonitoringTokenId("");
      } else {
        toast.error(response.data?.message || "تنظیمات مانیتورینگ توسط هسته مرکزی رد شد.");
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "خطا در تنظیم و راه‌اندازی مانیتورینگ.");
    } finally {
     setApiLoading(false);
    }
  };

  const handleAddRule = () => {
    if (rules.length >= 10) {
      toast.error("حداکثر مجاز به تنظیم ۱۰ قانون پاسخ هوشمند هستید.");
      return;
    }
    setRules([...rules, { keywords: "", actionType: "auto_respond", responseType: "text", responseText: "", mediaFile: null }]);
  };

  const handleRemoveRule = (index: number) => {
    const updated = rules.filter((_, i) => i !== index);
    setRules(updated.length === 0 ? [{ keywords: "", actionType: "auto_respond", responseType: "text", responseText: "", mediaFile: null }] : updated);
  };

  const handleRuleChange = (index: number, field: keyof SmartReplyRule, value: any) => {
    const updated = [...rules];
    updated[index] = { ...updated[index], [field]: value };
    setRules(updated);
  };

  const handleRuleFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const updated = [...rules];
      updated[index].mediaFile = file;
      updated[index].mediaPreviewUrl = URL.createObjectURL(file);
      setRules(updated);
    }
  };

  useEffect(() => {
    if (smartReplyModal) {
      const loadSmartResponses = async () => {
        try {
          const response = await apiClient.get("/dashboard-user/get-smart-response");
          if (response && response.data && response.data.length > 0) {
            const mappedRules = response.data.map((item: any) => ({
              keywords: item.question || "",
              actionType: item.answer === "no_answer" ? "no_respond" : "auto_respond",
              responseType: item.type === "media" ? "media" : "text", 
              responseText: item.answer === "no_answer" ? "" : item.answer,
              mediaFile: null
            }));
            setRules(mappedRules);
          } else {
            setRules([{ keywords: "", actionType: "auto_respond", responseType: "text", responseText: "", mediaFile: null }]);
          }
        } catch (err) {
          console.error("Error loading smart response:", err);
          setRules([{ keywords: "", actionType: "auto_respond", responseType: "text", responseText: "", mediaFile: null }]);
        }
      };
      loadSmartResponses();
    }
  }, [smartReplyModal]);

  const handleSmartReplySubmit = async () => {
    setApiLoading(true);

    const validRules = rules.filter(r => r.keywords.trim() !== "");

    const hasInvalidRule = validRules.some(r => r.actionType === "auto_respond" && r.responseType === "text" && !r.responseText.trim());
    if (hasInvalidRule) {
      toast.error("لطفاً کلمات کلیدی و متن پاسخ تمامی قوانین را وارد کنید.");
      setApiLoading(false);
      return;
    }

    const formattedData = validRules.map(rule => ({
      type: rule.responseType,
      keyword: rule.keywords.trim(),
      answer: rule.actionType === "no_respond" ? "no_answer" : rule.responseText.trim()
    }));

    try {
      await apiClient.post("/dashboard-user/set-smart-response", {
        mode: "upload",
        data: formattedData
      });
      toast.success("تنظیمات پاسخ هوشمند با موفقیت ذخیره شد");
      setSmartReplyModal(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "خطا در ثبت نهایی پایگاه قوانین پاسخ هوشمند.");
    } finally {
      setApiLoading(false);
    }
  };

  useEffect(() => {
    if (welcomeModal) {
      const loadWelcomeMessage = async () => {
        setWelcomeLoading(true);
        try {
          const { data } = await apiClient.get("/dashboard-user/get-welcome-message");
          if (data) {
            setWelcomeMessage(data.message || "");
            setIsWelcomeActive(data.status === "active");
          }
        } catch (err) {
          console.error("No welcome message configuration synchronized yet.");
        } finally {
          setWelcomeLoading(false);
        }
      };
      loadWelcomeMessage();
    }
  }, [welcomeModal]);

  useEffect(() => {
  if (monitoring && user?.id) {
    const loadSavedMonitoringToken = async () => {
      try {
        const response = await apiClient.get("/platforms/connect/monitoring");
        if (response.data && response.data.tokenId) {
          setMonitoringTokenId(response.data.tokenId);
        }
      } catch (err) {
        console.error("Failed to load saved monitoring configuration:", err);
      }
    };
    loadSavedMonitoringToken();
  }
}, [monitoring, user]);

  const handleWelcomeSubmit = async () => {
    if (isWelcomeActive && !welcomeMessage.trim()) {
      toast.error("لطفاً متن پیام خوش‌آمدگویی را وارد کنید.");
      return;
    }
    setWelcomeLoading(true);
    try {
      await apiClient.post("/dashboard-user/set-welcome-message", {
        status: isWelcomeActive ? "active" : "inactive",
        message: welcomeMessage.trim()
      });
      toast.success("تنظیمات پیام خوش‌آمدگویی مشترک با موفقیت ذخیره و فعال شد");
      setWelcomeModal(false);
    } catch (err: any) {
      console.error(err);
      toast.error("خطا در ذخیره‌سازی پیام خوش‌آمدگویی.");
    } finally {
      setWelcomeLoading(false);
    }
  };

  const today = new Intl.DateTimeFormat("fa-IR", { dateStyle: "full" }).format(time);
  const currentTime = time.toLocaleTimeString("fa-IR");

  return (
    <div className="flex flex-col lg:flex-row-reverse select-none dark:bg-zinc-900 min-h-screen">
      <Toaster position="top-center" />
      <Sidebar />

      <div className="flex flex-col-reverse lg:flex-row flex-1" dir="rtl">
        <div className="flex-1 md:m-3 dark:bg-zinc-900 order-2 lg:order-1">
          <Header />
          <h2 className="text-2xl md:text-3xl font-extrabold p-4 sm:p-5 md:mt-1 dark:text-amber-50 text-center md:text-right">
            پنل مدیریت
          </h2>

          <div className="mx-2 sm:mx-5 mb-6 bg-gradient-to-r from-[#C85CFF] to-[#a240d6] shadow-xl text-white p-5 sm:p-6 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-0 text-center sm:text-right transition-all">
            <div className="text-base sm:text-lg font-bold">
              خوش آمدید، <span className="text-amber-200">{user ? user.fullName : "کاربر عزیز"}</span>
            </div>
            <div className="text-xs sm:text-sm bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl space-y-1 sm:space-y-0 sm:flex sm:gap-4 border border-white/10">
              <p className="flex items-center gap-1 justify-center"><IoCalendarNumber /> {today}</p>
              <p className="flex items-center gap-1 justify-center"><FaClock /> ساعت: {currentTime}</p>
            </div>
          </div>

          {/* FIXED: تیره‌تر کردن بوردر کارت‌های اصلی دشبورد در حالت light (border-zinc-300) */}
          <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 w-full p-3 sm:p-5">
            <Link to={"/stats"} className="w-full group">
              <div className="flex flex-row items-center transition bg-white border border-zinc-300 hover:border-[#C85CFF]/40 hover:shadow-lg dark:hover:bg-zinc-800/80 p-5 rounded-3xl dark:bg-zinc-800/50 dark:border-zinc-700/50 w-full h-28">
                <div className="flex items-center justify-center bg-purple-50 dark:bg-zinc-700/50 w-14 h-14 rounded-2xl group-hover:bg-[#C85CFF]/10 transition-colors shrink-0">
                  <AiOutlineBarChart size={24} className="text-[#C85CFF]" />
                </div>
                <div dir="rtl" className="mr-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-amber-50">آمار</h3>
                  <p className="text-gray-400 text-xs mt-0.5 font-medium">اطلاعات آماری ربات شما</p>
                </div>
              </div>
            </Link>

            <Link to="/prompt-setup" className="w-full group">
              <div className="flex flex-row items-center transition bg-white border border-zinc-300 hover:border-[#C85CFF]/40 hover:shadow-lg dark:hover:bg-zinc-800/80 p-5 rounded-3xl dark:bg-zinc-800/50 dark:border-zinc-700/50 w-full h-28">
                <div className="flex items-center justify-center bg-purple-50 dark:bg-zinc-700/50 w-14 h-14 rounded-2xl group-hover:bg-[#C85CFF]/10 transition-colors shrink-0">
                  <TbPrompt size={24} className="text-[#C85CFF]" />
                </div>
                <div dir="rtl" className="mr-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-amber-50">تنظیم پرامپت</h3>
                  <p className="text-gray-400 text-xs mt-0.5 font-medium">تنظیم لحن دستوری ربات</p>
                </div>
              </div>
            </Link>

            <Link to="/database-setup" className="w-full group">
              <div className="flex flex-row items-center transition bg-white border border-zinc-300 hover:border-[#C85CFF]/40 hover:shadow-lg dark:hover:bg-zinc-800/80 p-5 rounded-3xl dark:bg-zinc-800/50 dark:border-zinc-700/50 w-full h-28">
                <div className="flex items-center justify-center bg-purple-50 dark:bg-zinc-700/50 w-14 h-14 rounded-2xl group-hover:bg-[#C85CFF]/10 transition-colors shrink-0">
                  <BsDatabase size={22} className="text-[#C85CFF]" />
                </div>
                <div dir="rtl" className="mr-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-amber-50">اتصال به دیتابیس</h3>
                  <p className="text-gray-400 text-xs mt-0.5 font-medium">اتصال ربات به داده های شما</p>
                </div>
              </div>
            </Link>

            <div
              onClick={() => setMonitoring(true)}
              className="flex flex-row items-center cursor-pointer transition bg-white border border-zinc-300 hover:border-[#C85CFF]/40 hover:shadow-lg dark:hover:bg-zinc-800/80 p-5 rounded-3xl dark:bg-zinc-800/50 dark:border-zinc-700/50 w-full h-28 group"
            >
              <div className="flex items-center justify-center bg-purple-50 dark:bg-zinc-700/50 w-14 h-14 rounded-2xl group-hover:bg-[#C85CFF]/10 transition-colors shrink-0">
                <LuMonitorDot size={24} className="text-[#C85CFF]" />
              </div>
              <div dir="rtl" className="mr-4">
                <span className="text-lg font-bold text-gray-900 dark:text-amber-50">مانیتورینگ ربات</span>
                <p className="text-gray-400 text-xs mt-0.5 font-medium">مشاهده لحظه ای پیام های ربات</p>
              </div>
            </div>

            <div
              onClick={() => setSmartReplyModal(true)}
              className="flex flex-row items-center cursor-pointer transition bg-white border border-zinc-300 hover:border-[#C85CFF]/40 hover:shadow-lg dark:hover:bg-zinc-800/80 p-5 rounded-3xl dark:bg-zinc-800/50 dark:border-zinc-700/50 w-full h-28 group"
            >
              <div className="flex items-center justify-center bg-purple-50 dark:bg-zinc-700/50 w-14 h-14 rounded-2xl group-hover:bg-[#C85CFF]/10 transition-colors shrink-0">
                <LuCpu size={24} className="text-[#C85CFF]" />
              </div>
              <div dir="rtl" className="mr-4">
                <span className="text-lg font-bold text-gray-900 dark:text-amber-50">پاسخ هوشمند</span>
                <p className="text-gray-400 text-xs mt-0.5 font-medium">پاسخ خودکار به پیام‌های خاص</p>
              </div>
            </div>

            <div
              onClick={() => setWelcomeModal(true)}
              className="flex flex-row items-center cursor-pointer transition bg-white border border-zinc-300 hover:border-[#C85CFF]/40 hover:shadow-lg dark:hover:bg-zinc-800/80 p-5 rounded-3xl dark:bg-zinc-800/50 dark:border-zinc-700/50 w-full h-28 group"
            >
              <div className="flex items-center justify-center bg-purple-50 dark:bg-zinc-700/50 w-14 h-14 rounded-2xl group-hover:bg-[#C85CFF]/10 transition-colors shrink-0">
                <LuMessageSquare size={22} className="text-[#C85CFF]" />
              </div>
              <div dir="rtl" className="mr-4">
                <span className="text-lg font-bold text-gray-900 dark:text-amber-50">پیام خوش‌آمدگویی</span>
                <p className="text-gray-400 text-xs mt-0.5 font-medium">متن شروع خودکار ربات (/start)</p>
              </div>
            </div>

            <div className="flex flex-row items-center bg-white border border-zinc-300 p-5 rounded-3xl dark:bg-zinc-800/50 dark:border-zinc-700/50 w-full h-28">
              <div className="flex items-center justify-center bg-purple-50 dark:bg-zinc-700/50 w-14 h-14 rounded-2xl shrink-0">
                <RiHistoryLine size={24} className="text-[#C85CFF]" />
              </div>
              <div dir="rtl" className="mr-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-amber-50">
                  {typeof remainingDays === "number" ? `${remainingDays} روز` : remainingDays}
                </h3>
                <p className="text-gray-400 text-xs mt-0.5 font-medium">زمان باقی مانده از اشتراک شما</p>
              </div>
            </div>

            <div className="flex flex-row items-center bg-gray-100/50 dark:bg-zinc-800/20 border border-dashed border-zinc-300 dark:border-zinc-700/40 p-5 rounded-3xl w-full h-28 cursor-not-allowed opacity-50">
              <div className="flex items-center justify-center bg-gray-200 dark:bg-zinc-700/50 w-14 h-14 rounded-2xl shrink-0">
                <BsTable size={22} className="text-gray-400" />
              </div>
              <div dir="rtl" className="mr-4">
                <h3 className="text-base font-bold text-gray-500 dark:text-gray-400">
                  اتصال به CRM <span className="text-purple-400 text-xs font-bold mr-1">(به‌زودی)</span>
                </h3>
                <p className="text-gray-400 text-xs mt-0.5 font-medium">دسترسی هوشمند به اطلاعات شما</p>
              </div>
            </div>
          </section>

          {/* FIXED: تیره‌تر کردن بوردر مودال مانیتورینگ در حالت light (border-zinc-200) */}
          {monitoring && (
            <div
              onClick={closeModal}
              className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white dark:bg-zinc-900 text-gray-800 dark:text-white rounded-3xl w-[90%] max-w-[790px] md:w-[790px] h-[auto] md:h-[350px] flex flex-col md:flex-row-reverse items-center justify-between p-5 md:p-8 relative shadow-2xl border border-zinc-200 dark:border-purple-500/30"
              >
                <div className="flex flex-col items-center justify-center w-full md:w-[45%] h-full mb-5 md:mb-0">
                  <div className="bg-gradient-to-tr from-[#C85CFF] to-[#8c41b1] w-full md:w-75 h-40 mt-5 rounded-[13px] flex items-center justify-center shadow-lg overflow-hidden cursor-pointer relative">
                    {!isPlaying ? (
                      <div
                        className="flex flex-col items-center justify-center w-full h-full bg-black/30 backdrop-blur-sm hover:bg-black/50 transition-all"
                        onClick={() => setIsPlaying(true)}
                      >
                        <FaPlay size={40} className="text-white opacity-90" />
                      </div>
                    ) : (
                      <video
                        src="/videos/monitoring-demo.mp4"
                        className="w-full h-full object-cover rounded-[13px]"
                        autoPlay
                        controls
                        onEnded={() => setIsPlaying(false)}
                      />
                    )}
                  </div>
                  <span className="text-sm mt-3 text-gray-600 dark:text-gray-300">آموزش نحوه فعال سازی مانیتورینگ</span>
                </div>

                <div className="flex flex-col w-full md:w-[60%] h-full py-3 justify-center">
                  <div>
                    <span className="hidden md:block text-2xl font-bold mb-4 text-[#C85CFF]">مانیتورینگ ربات</span>
                    <div className="flex flex-col-reverse items-stretch w-full md:max-w-sm gap-2">
                      <button
                        onClick={handleActivateMonitoring}
                        disabled={!monitoringTokenId.trim() || apiLoading}
                        className={`rounded-lg text-white px-4 py-2.5 text-sm font-bold transition cursor-pointer flex justify-center items-center ${
                          monitoringTokenId.trim() && !apiLoading
                            ? "bg-[#C85CFF] hover:bg-[#aa4ed8] shadow-md shadow-purple-500/10"
                            : "bg-gray-400 dark:bg-gray-600 cursor-not-allowed opacity-80 dark:opacity-60"
                        }`}
                      >
                        {apiLoading ? <FaSpinner className="animate-spin" /> : "فعال سازی مانیتورینگ"}
                      </button>

                      <input
                        dir="ltr"
                        type="text"
                        placeholder="وارد کردن شناسه عددی کاربر"
                        value={monitoringTokenId}
                        onChange={(e) => setMonitoringTokenId(e.target.value)}
                        className="w-full bg-gray-50 dark:bg-zinc-800 border border-zinc-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 font-medium"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col items-start mt-5">
                    <ul dir="rtl" className="list-disc pr-5 text-xs text-gray-500 dark:text-gray-400 leading-6 font-medium">
                      <li>برای دریافت شناسه عددی (ID) به بات تلگرام @manihooti_bot مراجعه کنید.</li>
                      <li>پیام /start را ارسال کنید.</li>
                      <li>شناسه نمایش‌داده‌شده را در کادر بالا وارد کرده و «فعال‌سازی مانیتورینگ» را بزنید.</li>
                      <li>پس از تایید موفقیت‌آمیز، می‌توانید پیام‌ها را به صورت لحظه‌ای مانیتور کنید.</li>
                    </ul>
                  </div>
                </div>

                <button onClick={closeModal} className="absolute top-4 left-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white text-xl cursor-pointer p-2 z-10">✕</button>
              </div>
            </div>
          )}

          {/* FIXED: تیره‌تر کردن بوردر مودال پاسخ هوشمند در حالت light (border-zinc-200) */}
          {smartReplyModal && (
            <div onClick={closeModal} className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-2 sm:p-4 overflow-y-auto">
              <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-zinc-900 text-gray-800 dark:text-white rounded-3xl w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] flex flex-col p-4 sm:p-6 shadow-2xl border border-zinc-200 dark:border-purple-500/30 overflow-y-auto relative">
                
                <button onClick={closeModal} className="absolute top-3 sm:top-4 left-3 sm:left-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white text-xl cursor-pointer p-2 z-10">✕</button>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-zinc-200 dark:border-zinc-800 pb-4 mb-4 gap-4 pl-12">
                  <h3 className="text-lg sm:text-xl font-bold text-[#C85CFF]">پاسخ خودکار به پیام‌های خاص</h3>
                </div>

                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-6 mb-6">
                  کلمات مشخص شده بدون پردازش هوش مصنوعی و مستقیماً بر اساس قوانینی که تعیین کرده‌اید رفتار خواهند شد. برای غیرفعال کردن، کافیست قوانین را حذف کنید.
                </p>

                <div className="space-y-4 sm:space-y-6 overflow-y-auto pr-1 flex-1 max-h-[50vh]">
                  {rules.map((rule, idx) => (
                    <div key={idx} className="p-4 sm:p-5 bg-gray-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-200 dark:border-zinc-700/50 relative shadow-sm">
                      <button onClick={() => handleRemoveRule(idx)} className="absolute top-3 sm:top-4 left-3 sm:left-4 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-500 transition cursor-pointer p-2 z-10">
                        <FaTrash size={14} />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 pt-6 sm:pt-2">
                        <div>
                          <label className="block text-xs font-semibold mb-2 text-gray-700 dark:text-gray-300">
                            هنگامی که کاربر کلمات زیر را ارسال کرد (با کاما جدا کنید):
                          </label>
                          <input
                            type="text"
                            placeholder="مثال: قیمت, هزینه, آدرس"
                            value={rule.keywords}
                            onChange={(e) => handleRuleChange(idx, "keywords", e.target.value)}
                            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-gray-800 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#C85CFF]"
                          />
                        </div>

                        <div className="flex flex-col justify-end space-y-3">
                          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer text-gray-700 dark:text-gray-300">
                            <input
                              type="radio"
                              name={`actionType_${idx}`}
                              checked={rule.actionType === "auto_respond"}
                              onChange={() => handleRuleChange(idx, "actionType", "auto_respond")}
                              className="accent-[#C85CFF]"
                            />
                            سپس پاسخ خودکار ارسال شود
                          </label>
                          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer text-gray-700 dark:text-gray-300">
                            <input
                              type="radio"
                              name={`actionType_${idx}`}
                              checked={rule.actionType === "no_respond"}
                              onChange={() => handleRuleChange(idx, "actionType", "no_respond")}
                              className="accent-[#C85CFF]"
                            />
                            پاسخی داده نشود (نادیده گرفتن این پیام)
                          </label>
                        </div>
                      </div>

                      {rule.actionType === "auto_respond" && (
                        <div className="mt-5 border-t border-zinc-200 dark:border-zinc-700/50 pt-5">
                          <div className="flex flex-wrap items-center gap-2 mb-4 bg-gray-200 dark:bg-zinc-900/50 p-1.5 rounded-lg w-max border border-zinc-300 dark:border-zinc-800">
                            <button
                              onClick={() => handleRuleChange(idx, "responseType", "text")}
                              className={`text-xs px-4 py-1.5 rounded-md transition-colors cursor-pointer ${
                                rule.responseType === "text" ? "bg-[#C85CFF] text-white" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                              }`}
                            >
                              متن ساده
                            </button>
                            <button
                              onClick={() => handleRuleChange(idx, "responseType", "media")}
                              className={`text-xs px-4 py-1.5 rounded-md transition-colors cursor-pointer ${
                                rule.responseType === "media" ? "bg-[#C85CFF] text-white" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                              }`}
                            >
                              عکس / ویدیو
                            </button>
                          </div>
                          
                          {rule.responseType === "text" ? (
                            <textarea
                              placeholder="متنی که در پاسخ به کلمات بالا ارسال خواهد شد را بنویسید..."
                              value={rule.responseText}
                              onChange={(e) => handleRuleChange(idx, "responseText", e.target.value)}
                              className="w-full h-24 resize-none bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-gray-800 dark:text-white rounded-lg p-3 text-sm focus:outline-none focus:border-[#C85CFF]"
                            />
                          ) : (
                            <div className="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-zinc-900 p-4 rounded-lg border border-zinc-300 dark:border-zinc-700">
                              <input 
                                type="file" 
                                accept="image/*,video/*" 
                                onChange={(e) => handleRuleFileChange(idx, e)} 
                                className="text-xs text-gray-700 dark:text-gray-300 file:bg-[#C85CFF] file:border-0 file:text-white file:px-4 file:py-2 file:rounded-md file:cursor-pointer hover:file:bg-purple-600 transition" 
                              />
                              {rule.mediaPreviewUrl && (
                                <div className="w-20 h-20 rounded-md overflow-hidden bg-gray-100 dark:bg-black flex items-center justify-center border border-zinc-300 dark:border-zinc-600 shadow-inner">
                                  {rule.mediaFile?.type.startsWith("image") ? (
                                    <img src={rule.mediaPreviewUrl} className="object-cover w-full h-full" alt="Preview" />
                                  ) : (
                                    <span className="text-[11px] text-[#C85CFF] font-bold">ویدیو</span>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  <button onClick={handleAddRule} className="w-full flex items-center justify-center gap-2 border border-dashed border-[#C85CFF] text-[#C85CFF] hover:bg-[#C85CFF]/5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer">
                    <FaPlus size={12} /> افزودن قانون جدید برای کلمات خاص
                  </button>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-end">
                  <div className="flex gap-3">
                    <button onClick={closeModal} className="bg-gray-200 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700 text-sm px-5 py-2.5 rounded-lg transition cursor-pointer font-medium text-gray-700 dark:text-gray-300">
                      لغو
                    </button>
                    <button onClick={handleSmartReplySubmit} disabled={apiLoading} className="bg-[#C85CFF] hover:bg-[#b953eb] text-white text-sm font-bold px-8 py-2.5 rounded-lg transition cursor-pointer flex items-center gap-2 shadow-lg">
                      {apiLoading ? <FaSpinner className="animate-spin" /> : "ذخیره تغییرات"}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* FIXED: تیره‌تر کردن بوردر مودال پیام خوش‌آمدگویی در حالت light (border-zinc-300) */}
          {welcomeModal && (
            <div onClick={closeModal} className="fixed inset-0 flex items-center justify-center bg-zinc-950/70 backdrop-blur-md z-50 p-4">
              <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-zinc-900 text-gray-800 dark:text-white rounded-[32px] w-full max-w-xl flex flex-col p-6 shadow-2xl border border-zinc-300 dark:border-purple-500/20 relative animate-in fade-in duration-200">
                
                <button onClick={closeModal} className="absolute top-4 left-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors text-lg cursor-pointer p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full w-8 h-8 flex items-center justify-center">✕</button>

                <div className="flex justify-between items-center border-b border-zinc-300 dark:border-zinc-800 pb-4 mb-4 pl-10">
                  <h3 className="text-lg font-black text-[#C85CFF] flex items-center gap-2">
                    <LuMessageSquare size={18} />
                    <span>تنظیم پیام خوش‌آمدگویی</span>
                  </h3>
                  <button onClick={() => setIsWelcomeActive(!isWelcomeActive)} className="flex items-center gap-2 focus:outline-none cursor-pointer">
                    {isWelcomeActive ? <FaToggleOn size={32} className="text-[#C85CFF]" /> : <FaToggleOff size={32} className="text-zinc-400 dark:text-zinc-600" />}
                    <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">{isWelcomeActive ? "وضعیت: فعال" : "وضعیت: غیرفعال"}</span>
                  </button>
                </div>

                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-6 mb-5">
                  متنی که در کادر زیر وارد می‌کنید، به محض زدن دکمه <span className="font-mono bg-zinc-100 dark:bg-zinc-950 px-1 py-0.5 rounded text-[#C85CFF]">/start</span> توسط مخاطب، به عنوان پیام اولیه به صورت همزمان در هر دو پلتفرم ربات شما (تلگرام و بله) ارسال خواهد شد.
                </p>

                {welcomeLoading ? (
                  <div className="flex justify-center items-center py-10">
                    <FaSpinner className="animate-spin text-[#C85CFF] text-2xl" />
                  </div>
                ) : (
                  <div className="space-y-4 flex-1">
                    <div>
                      <label className="block text-[11px] font-bold text-zinc-400 dark:text-zinc-500 mb-2">
                        متن پیام آغازین ربات:
                      </label>
                      <textarea
                        disabled={!isWelcomeActive}
                        placeholder="مثال: سلام! به هوتی‌بات خوش آمدید. چطور می‌توانم کمکتان کنم؟"
                        value={welcomeMessage}
                        onChange={(e) => setWelcomeMessage(e.target.value)}
                        rows={5}
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-zinc-800 dark:text-white rounded-xl p-3.5 text-xs sm:text-sm shadow-inner focus:outline-none focus:border-[#C85CFF] resize-none hide-scrollbar disabled:opacity-50 disabled:cursor-not-allowed leading-relaxed"
                      />
                    </div>
                  </div>
                )}

                <div className="mt-6 pt-4 border-t border-zinc-300 dark:border-zinc-800 flex justify-end gap-3">
                  <button onClick={closeModal} className="bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold px-5 py-2.5 rounded-xl transition cursor-pointer text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700">
                    انصراف
                  </button>
                  <button onClick={handleWelcomeSubmit} disabled={welcomeLoading} className="bg-[#C85CFF] hover:bg-[#b953eb] text-white text-xs font-black px-6 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-purple-500/10">
                    {welcomeLoading ? <FaSpinner className="animate-spin" /> : <FaSave />}
                    <span>ذخیره پیام مشترک</span>
                  </button>
                </div>

              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}