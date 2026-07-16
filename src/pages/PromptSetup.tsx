import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { FaArrowLeft, FaArrowRight, FaBriefcase, FaComments, FaRobot, FaBuilding } from "react-icons/fa";
import { FaSpinner } from "react-icons/fa6";
import toast, { Toaster } from "react-hot-toast";
import apiClient from "../api/apiClient"; // FIXED: Restored to local apiClient to preserve auth headers and prevent logout
import { useUser } from "../context/UserContext";

export default function PromptSetup() {
  const navigate = useNavigate();
  const { user } = useUser();
  const [step, setStep] = useState(1);
  const [apiLoading, setApiLoading] = useState(false);

  const [businessName, setBusinessName] = useState("");
  const [selectedTone, setSelectedTone] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [businessField, setBusinessField] = useState("");

  const toneDisplayList = [
    { id: "friendly", title: "صمیمی و پرانرژی", desc: "لحن دوستانه، محاوره‌ای و پرانرژی مناسب برای ارتباط با نسل جوان" },
    { id: "professional", title: "رسمی و محترمانه", desc: "استفاده از کلمات دقیق، کتابی و کاملاً ساختاریافته بدون عبارات عامیانه" },
    { id: "supportive", title: "همدلانه و صبور", desc: "لحن آرامش‌بخش و متمرکز بر حل چالش‌ها و راهنمایی گام‌به‌گام کاربر" }
  ];

  const roleDisplayList = [
    { id: "sales", title: "کارشناس فروش و مشاوره خرید", desc: "راهنمایی در انتخاب خدمات یا کالا، معرفی مزایا و ترغیب به ثبت سفارش" },
    { id: "support", title: "پشتیبان فنی و پاسخگوی سؤالات", desc: "حل مشکلات کاربران، ارائه راهکارهای فنی و پاسخ به سوالات بر اساس دیتابیس متصل" },
    { id: "lead", title: "مسئول روابط عمومی و ثبت اطلاعات", desc: "خوش‌آمدگویی اولیه، دریافت اطلاعات تماس کاربران و ارجاع به اپراتورها" }
  ];

  const handleNext = () => {
    if (step === 1 && !businessName.trim()) {
      toast.error("لطفاً نام کسب‌وکار خود را وارد کنید.");
      return;
    }
    if (step === 2 && !selectedTone) {
      toast.error("لطفاً یک لحن برای مکالمه انتخاب کنید.");
      return;
    }
    if (step === 3 && !selectedRole) {
      toast.error("لطفاً مسئولیت اصلی ربات را انتخاب کنید.");
      return;
    }
    if (step === 4 && !businessField.trim()) {
      toast.error("لطفاً حوزه فعالیت خود را شرح دهید.");
      return;
    }
    setStep((prev) => prev + 1);
  };

  const handlePrev = () => {
    setStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (!businessField.trim()) {
      toast.error("لطفاً حوزه فعالیت را مشخص کنید.");
      return;
    }

    setApiLoading(true);

    const currentUserId = user?.id || "default-user-id";
    const currentSubscription = user?.subscriptionType || "basic";

    try {
      // Dispatches seamlessly using the internal configured client to ensure session retention
      await apiClient.post("/prompt", {
        userId: currentUserId,
        subscription: currentSubscription,
        businessName: businessName.trim(),
        conversationalTone: selectedTone, 
        responsibilityRobot: selectedRole, 
        businessArea: businessField.trim()
      });

      toast.success("تنظیمات پرامپت با موفقیت ثبت شد");
      setTimeout(() => navigate("/"), 2000);
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "خطا در ثبت پرامپت هوشمند.");
    } finally {
      setApiLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row-reverse select-none dark:bg-zinc-900 min-h-screen">
      <Toaster position="top-center" />
      <Sidebar />

      <div className="flex flex-col flex-1 md:m-3" dir="rtl">
        <Header />
        
        <div className="max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-6 dark:text-amber-50">پیکربندی هوشمند ربات</h2>
          
          <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-2 rounded-full mb-8 overflow-hidden">
            <div 
              className="bg-[#C85CFF] h-full transition-all duration-300" 
              style={{ width: `${(step / 4) * 100}%` }}
            ></div>
          </div>

          <div className="bg-white dark:bg-zinc-800 rounded-3xl p-6 md:p-8 shadow-xl border border-zinc-100 dark:border-zinc-700/50">
            
            {step === 1 && (
              <div className="animate-fadeIn">
                <div className="flex items-center gap-3 mb-4 text-[#C85CFF]">
                  <FaBuilding size={24} />
                  <span className="text-xl font-bold">مرحله اول: نام کسب‌وکار</span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-6">نام برند، شرکت یا مجموعه خود را وارد کنید تا ربات خود را نماینده این نام معرفی کند.</p>
                <input 
                  type="text" 
                  placeholder="مثال: مدیریت سیستم هوتی / شرکت بازرگانی رویان"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200"
                />
              </div>
            )}

            {step === 2 && (
              <div className="animate-fadeIn">
                <div className="flex items-center gap-3 mb-4 text-[#C85CFF]">
                  <FaComments size={24} />
                  <span className="text-xl font-bold">مرحله دوم: لحن مکالمه</span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-6">قالب و لحن گفتگوی مدل هوش مصنوعی با مخاطبان را تعیین کنید.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {toneDisplayList.map((t) => (
                    <div 
                      key={t.id}
                      onClick={() => setSelectedTone(t.id)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${selectedTone === t.id ? "border-[#C85CFF] bg-[#C85CFF]/10" : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300"}`}
                    >
                      <h4 className="font-bold text-base mb-2 dark:text-white">{t.title}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 leading-5">{t.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="animate-fadeIn">
                <div className="flex items-center gap-3 mb-4 text-[#C85CFF]">
                  <FaRobot size={24} />
                  <span className="text-xl font-bold">مرحله سوم: مسئولیت ربات</span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-6">وظیفه و تارگت عملکردی اصلی عامل هوشمند را در سناریو مشخص کنید.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {roleDisplayList.map((r) => (
                    <div 
                      key={r.id}
                      onClick={() => setSelectedRole(r.id)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${selectedRole === r.id ? "border-[#C85CFF] bg-[#C85CFF]/10" : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300"}`}
                    >
                      <h4 className="font-bold text-base mb-2 dark:text-white">{r.title}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 leading-5">{r.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="animate-fadeIn">
                <div className="flex items-center gap-3 mb-4 text-[#C85CFF]">
                  <FaBriefcase size={24} />
                  <span className="text-xl font-bold">مرحله چهارم: حوزه فعالیت کسب‌وکار</span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-6">به صورت مختصر ساختار فعالیت، خدمات یا محصولاتی که ارائه می‌دهید را تبیین کنید.</p>
                <textarea 
                  placeholder="مثال: این مجموعه در حوزه ارائه خدمات نرم‌افزاری، ربات‌های هوشمند تحت وب و مدیریت پایگاه داده‌های سازمانی فعالیت می‌کند..."
                  value={businessField}
                  onChange={(e) => setBusinessField(e.target.value)}
                  className="w-full h-32 resize-none p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-base focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200"
                ></textarea>
              </div>
            )}

            <div className="flex items-center justify-between mt-8 pt-4 border-t border-zinc-100 dark:border-zinc-700">
              {step > 1 ? (
                <button 
                  type="button"
                  onClick={handlePrev}
                  className="flex items-center gap-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-white font-medium text-sm sm:text-base cursor-pointer"
                >
                  <FaArrowRight /> مرحله قبلی
                </button>
              ) : <div />}

              {step < 4 ? (
                <button 
                  type="button"
                  onClick={handleNext}
                  className="bg-[#C85CFF] hover:bg-[#b953eb] text-white px-5 py-2.5 rounded-xl text-sm sm:text-base font-semibold flex items-center gap-2 transition cursor-pointer shadow-md"
                >
                  مرحله بعدی <FaArrowLeft />
                </button>
              ) : (
                <button 
                  type="button"
                  onClick={handleSubmit}
                  disabled={apiLoading}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl text-sm sm:text-base font-bold flex items-center gap-2 transition cursor-pointer shadow-md disabled:opacity-50"
                >
                  {apiLoading ? <FaSpinner className="animate-spin" /> : "ثبت نهایی تنظیمات"}
                </button>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}