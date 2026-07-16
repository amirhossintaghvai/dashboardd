// src/pages/Subscribtion.tsx

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { FaCrown, FaSpinner } from "react-icons/fa";
import { useState, useContext, useRef, useEffect } from "react";
import { AddtoCheckoutContext } from "../context/AddtoCheckoutContext";
import { useNavigate } from "react-router-dom";
import { GoOrganization } from "react-icons/go";
import apiClient from "../api/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { useUser } from "../context/UserContext";

type PlanFromAPI = {
  id: number;
  name: string;
  price: number | string; 
  durationInDays: number;
  description?: string;
};

type Product = {
  id: number;
  name: string;
  price: number;
  color: string;
  bg: string;
  features: string[];
  description: string;
  badge?: string;
};

const getPlanVisuals = (name: string): Pick<Product, 'color' | 'bg' | 'badge'> => {
  const n = name.toLowerCase();
  if (n.includes("پایه") || n.includes("basic")) {
    return { color: "text-amber-700", bg: "bg-white dark:bg-zinc-800/80 border-amber-500/20" };
  }
  if (n.includes("استارتاپ") || n.includes("startup")) {
    return { color: "text-gray-400", bg: "bg-white dark:bg-zinc-800/80 border-blue-500/20" };
  }
  if (n.includes("حرفه‌ای") || n.includes("pro")) {
    return { color: "text-yellow-500", bg: "bg-white dark:bg-zinc-800/90 border-purple-500/50 ring-2 ring-purple-500/20", badge: "محبوب‌ترین" };
  }
  if (n.includes("بیزنسی") || n.includes("enterprise") || n.includes("سازمانی")) {
    return { color: "text-purple-500", bg: "bg-white dark:bg-zinc-800/80 border-emerald-500/20" };
  }
  return { color: "text-purple-400", bg: "bg-white dark:bg-zinc-800/80 border-purple-500/20" };
};

const parseDescription = (description: string | undefined): { mainDesc: string, features: string[] } => {
  if (!description) {
    return { mainDesc: "توضیحات به زودی...", features: [] };
  }
  const parts = description.split('|');
  
  const rawFeatures = parts.slice(1);
  const mappedFeatures = rawFeatures
    .map(f => f.trim() === "ارسال ویس هوشمند" ? "پاسخ هوشمند نامحدود" : f);

  // اضافه کردن پلتفرم بله و آنالیز تصویر به لیست ویژگی‌ها
  if (!mappedFeatures.includes("اتصال به پیام‌رسان بله")) {
    mappedFeatures.push("اتصال به پیام‌رسان بله");
  }
  if (!mappedFeatures.includes("آنالیز تصویر ارسالی کاربر")) {
    mappedFeatures.push("آنالیز تصویر ارسالی کاربر");
  }

  return { 
    mainDesc: parts[0] || "توضیحات پلن", 
    features: mappedFeatures 
  };
};

const checkFeatureAvailability = (planName: string, featureName: string): boolean => {
  // مانیتورینگ برای همه پلن‌ها تیکش می‌خورد (از لیست محدودیت حذف شد)
  // آنالیز تصویر برای دو پلن اول ضربدر قرمز (غیرفعال) و برای دو پلن آخر تیک سبز (فعال) می‌خورد
  const unavailableMap: Record<string, string[]> = {
    "پلن پایه": ["آنالیز ویس کاربر", "آنالیز تصویر ارسالی کاربر"],
    "پلن استارتاپی": ["آنالیز تصویر ارسالی کاربر"],
    "پلن حرفه‌ای": [],
    "پلن بیزنسی": [],
  };
  const list = unavailableMap[planName] || [];
  return list.includes(featureName);
};

export default function Subscribtion() {
  const { addSubscription } = useContext(AddtoCheckoutContext)!;
  const { refetch } = useUser(); 
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [plans, setPlans] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<Product | null>(null);
  const [purchaseLoadingId, setPurchaseLoadingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchPlans = async () => {
      setLoading(true);
      try {
        const response = await apiClient.get<PlanFromAPI[]>("/payment/plans");
        
        if (Array.isArray(response.data)) {
          const fetchedPlans = response.data.map((apiPlan) => {
            const { color, bg, badge } = getPlanVisuals(apiPlan.name);
            const { mainDesc, features } = parseDescription(apiPlan.description);
            
            // تمیزکاری لایه برای ممانعت از تکثیر ویژگی
            const cleanFeatures = features.filter(f => f !== "پاسخ هوشمند نامحدود");
            
            // تنظیم دقیق پاسخ هوشمند نامحدود در ردیف دوم (اندکس ۱ ویژگی‌ها)
            cleanFeatures.splice(1, 0, "پاسخ هوشمند نامحدود");

            return {
              id: apiPlan.id,
              name: apiPlan.name,
              price: typeof apiPlan.price === 'string' ? parseInt(apiPlan.price) : apiPlan.price,
              color,
              bg,
              features: cleanFeatures,
              description: mainDesc,
              badge
            };
          });
          setPlans(fetchedPlans);
        }
      } catch (err) {
        console.error("Error fetching plans:", err);
        toast.error("خطا در دریافت لیست پلن‌ها.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const handleBuyClick = async (item: Product) => {
    if (item.price === 0) {
      setPurchaseLoadingId(item.id);
      try {
        const response = await apiClient.post("/payment/pay", { planId: item.id });
        toast.success(response.data?.message || "پلن رایگان شما با موفقیت فعال گردید!");
        if (typeof refetch === "function") {
          await refetch();
        }
      } catch (err: any) {
        toast.error(err.response?.data?.message || "خطا در فعال‌سازی پلن رایگان.");
      } finally {
        setPurchaseLoadingId(null);
      }
      return;
    }

    addSubscription({ id: item.id, name: item.name, price: item.price });
    navigate("/checkout");
  };

  return (
    // قفل کردن سرریز کل صفحه و سایدبار جهت اسکرول مجزا
    <div className="flex flex-col md:flex-row-reverse select-none dark:bg-zinc-900 h-screen overflow-hidden">
      <Toaster position="top-center" />
      <Sidebar />

      {/* بخش محتوای اصلی */}
      <div className="flex flex-col flex-1 md:m-3 h-full overflow-hidden" dir="rtl">
        <Header />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center px-5 mt-4 shrink-0">
          <h2 className="text-2xl md:text-3xl font-extrabold dark:text-amber-50">
            خرید اشتراک هوتی‌بات
          </h2>
        </div>

        {/* لایه اسکرول درونی ایزوله برای کارت‌ها و بنر سازمان */}
        <div className="flex-1 overflow-y-auto px-5 mt-4 pb-6 custom-scrollbar flex flex-col gap-8 min-h-0">
          
          <div ref={scrollRef} className="w-full">
            {loading ? (
              <div className="flex justify-center items-center w-full h-72">
                <FaSpinner className="animate-spin text-purple-500 text-3xl" />
              </div>
            ) : (
              // تراز و چیدمان پلتفرم‌ها به صورت گرید منظم کنار هم در دسکتاپ
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
                {plans.map((item) => {
                  const isCurrentFreePurchasing = purchaseLoadingId === item.id;
                  return (
                    <div key={item.id} className={`w-full flex flex-col justify-between relative shadow-xl rounded-3xl overflow-hidden transform transition-all duration-300 hover:-translate-y-1.5 border border-gray-100 dark:border-zinc-700/50 ${item.bg}`}>
                      <div>
                        {item.badge && (
                          <span className="absolute top-4 left-4 bg-purple-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-md">
                            {item.badge}
                          </span>
                        )}
                        
                        <div className="flex justify-center mt-6">
                          <div className="p-3 bg-purple-50 dark:bg-zinc-700/50 rounded-2xl">
                            <FaCrown className={`text-3xl sm:text-4xl ${item.color}`} />
                          </div>
                        </div>

                        <div className="p-4 flex flex-col items-center text-center space-y-1">
                          <h3 className="text-lg font-black text-gray-900 dark:text-gray-100">
                            {item.name}
                          </h3>
                          <p className="text-purple-600 dark:text-purple-400 font-black text-xl">
                            {item.price === 0 ? "رایگان" : `${item.price.toLocaleString()} تومان`}
                          </p>
                        </div>

                        <ul className="px-5 pb-4 space-y-2.5 text-xs text-gray-600 dark:text-gray-300">
                          {item.features.map((feature, index) => {
                            const isUnavailable = checkFeatureAvailability(item.name, feature);
                            return (
                              <li key={index} className="flex items-center gap-2 border-b border-gray-100 dark:border-zinc-700/20 pb-2 last:border-none">
                                <span className={`text-[10px] p-0.5 rounded-full flex items-center justify-center w-4 h-4 ${isUnavailable ? "text-red-500 bg-red-500/10" : "text-green-500 bg-green-500/10"}`}>
                                  {isUnavailable ? "✕" : "✓"}
                                </span>
                                <span className={isUnavailable ? "opacity-50 line-through" : "font-medium"}>
                                  {feature}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      <div className="flex gap-2 justify-center p-4 border-t border-gray-100 dark:border-zinc-700/50 bg-gray-50/50 dark:bg-zinc-800/40 mt-auto">
                        <button 
                          disabled={purchaseLoadingId !== null} 
                          onClick={() => handleBuyClick(item)} 
                          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 px-2 rounded-xl font-bold transition-all cursor-pointer text-xs flex items-center justify-center gap-1 disabled:opacity-50 shadow-md"
                        >
                          {isCurrentFreePurchasing ? <FaSpinner className="animate-spin" /> : (item.price === 0 ? "فعال‌سازی" : "خرید اشتراک")}
                        </button>
                        <button disabled={purchaseLoadingId !== null} onClick={() => setSelectedPlan(item)} className="bg-gray-200/80 hover:bg-gray-200 text-gray-700 dark:bg-zinc-700 dark:text-gray-200 dark:hover:bg-zinc-600 py-2 px-3 rounded-xl font-bold transition-all cursor-pointer text-xs">
                          جزئیات
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* بنر پلن سازمانی */}
          {!loading && (
            <div className="w-full shrink-0 relative flex flex-col md:flex-row items-center justify-between shadow-xl rounded-3xl overflow-hidden bg-gradient-to-r from-purple-600 via-[#C85CFF] to-indigo-600 text-white p-5 md:p-6 gap-4 border border-purple-400/20">
              <div className="flex items-center gap-4 text-right w-full md:w-auto">
                <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl shrink-0">
                  <GoOrganization className="text-3xl sm:text-4xl text-amber-300" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-lg sm:text-xl font-black tracking-tight">نیاز به زیرساخت اختصاصی و پلن سازمانی دارید؟</h3>
                  <p className="text-xs opacity-90 leading-relaxed max-w-2xl">
                    در صورتی که حجم پیام‌های شما فراتر از بسته‌های عادی است یا تمایل به استقرار ربات هوش مصنوعی روی سرورهای اختصاصی خود دارید، با تیم پشتیبانی سازمانی هوتی‌بات در ارتباط باشید.
                  </p>
                </div>
              </div>
              <div className="shrink-0 w-full md:w-auto flex justify-end">
                <a href="https://t.me/HootibotSupport" target="_blank" rel="noopener noreferrer" className="w-full md:w-auto text-center bg-white text-purple-700 hover:bg-gray-100 py-2.5 px-5 rounded-xl font-black transition-all duration-300 cursor-pointer text-xs sm:text-sm shadow-lg whitespace-nowrap">
                  ارتباط با مشاور سازمانی
                </a>
              </div>
            </div>
          )}
        </div>

        {/* مودال نمایش جزئیات پلن */}
        {selectedPlan && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4" onClick={() => setSelectedPlan(null)}>
            <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-2xl w-full max-w-[420px] p-6 sm:p-7 border border-gray-100 dark:border-zinc-700" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 text-right">
                {selectedPlan.name}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-5 leading-relaxed text-sm text-right">
                {selectedPlan.description}
              </p>
              <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300 mb-6">
                {selectedPlan.features.map((feature, index) => {
                  const isUnavailable = checkFeatureAvailability(selectedPlan.name, feature);
                  return (
                    <li key={index} className="flex items-center gap-2">
                      <span className={isUnavailable ? "text-red-500" : "text-green-500"}>
                        {isUnavailable ? "✕" : "✓"}
                      </span>
                      {feature}
                    </li>
                  );
                })}
              </ul>
              <div className="flex justify-end gap-3 border-t dark:border-zinc-700 pt-4">
                <button onClick={() => setSelectedPlan(null)} className="text-gray-500 hover:text-gray-700 py-2 px-4 rounded-lg font-medium transition-all cursor-pointer text-sm">
                  بستن
                </button>
                <button 
                  disabled={purchaseLoadingId !== null}
                  onClick={() => { handleBuyClick(selectedPlan); setSelectedPlan(null); }} 
                  className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-5 rounded-xl font-bold transition-all cursor-pointer text-sm"
                >
                  {purchaseLoadingId === selectedPlan.id ? <FaSpinner className="animate-spin" /> : (selectedPlan.price === 0 ? "فعال‌سازی" : "خرید پلن")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}