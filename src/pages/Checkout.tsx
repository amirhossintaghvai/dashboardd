// src/pages/Checkout.tsx
import { useContext, useState, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import { AddtoCheckoutContext, type Subscription } from "../context/AddtoCheckoutContext"; 
import apiClient from "../api/apiClient"; 
import { useNavigate } from "react-router-dom"; 
import { FaSpinner, FaCreditCard, FaTicketAlt, FaInfoCircle, FaCheckCircle } from "react-icons/fa"; 
import { useUser } from "../context/UserContext";

type PriceInfo = {
  originalPrice: number;
  finalPrice: number;
  discount: number;
  planId?: number;
};

type PaymentPreparationResponse = {
  paymentUrl: string;
  freeActivation: false;
};
type FreeActivationResponse = {
  freeActivation: true;
  message: string;
};

function Checkout() {
  const { subscriptions } = useContext(AddtoCheckoutContext)!;
  const navigate = useNavigate();
  const { refetch } = useUser();

  const [discountCode, setDiscountCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [priceInfo, setPriceInfo] = useState<PriceInfo | null>(null);

  const subscription: Subscription | undefined = subscriptions[0];

  useEffect(() => {
    if (!subscription) {
      toast.error("هیچ پلنی انتخاب نشده، در حال بازگشت...");
      navigate("/subscribtion");
    } else {
      setPriceInfo({
        originalPrice: subscription.price,
        finalPrice: subscription.price,
        discount: 0,
        planId: subscription.id
      });
    }
  }, [subscription, navigate]);

  const applyDiscount = async () => {
    if (!subscription) return;
    if (!discountCode.trim()) {
      toast.error("لطفا کد تخفیف را وارد کنید.");
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post<PriceInfo>("/payment/discountcode", {
        planId: subscription.id,
        discountCode: discountCode,
      });

      setPriceInfo(response.data);
      if (response.data.discount > 0) {
        toast.success("کد تخفیف با موفقیت اعمال شد.");
      } else {
        toast.error("کد تخفیف معتبر نیست.");
      }
    } catch (err) {
      console.error("Error applying discount:", err);
      toast.error("خطا در اعمال کد تخفیف.");
      if (subscription) {
        setPriceInfo({
          originalPrice: subscription.price,
          finalPrice: subscription.price,
          discount: 0,
          planId: subscription.id
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!priceInfo || !subscription) {
      toast.error("اطلاعات پرداخت کامل نیست. لطفاً صفحه را رفرش کنید.");
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post<PaymentPreparationResponse | FreeActivationResponse>("/payment/pay", {
        planId: subscription.id,
        discountCode: priceInfo.discount > 0 ? discountCode : undefined,
      });

      if (response.data && response.data.freeActivation === true) {
        toast.success("اشتراک شما با موفقیت (رایگان) فعال شد!");
        refetch(); 
        navigate('/payment-success?ref_id=FREE_ACTIVATION');
      } 
      else if (response.data && response.data.paymentUrl) {
        toast.success("درحال انتقال به درگاه پرداخت...");
        window.location.href = response.data.paymentUrl;
      } 
      else {
        toast.error("خطا: پاسخ نامعتبر از سرور دریافت شد.");
        setLoading(false);
      }

    } catch (err) {
      console.error("Error preparing payment:", err);
      toast.error("خطا در آماده‌سازی پرداخت.");
      setLoading(false);
    }
  };

  if (!subscription || !priceInfo) {
    return (
      <div className="bg-zinc-50 dark:bg-zinc-900 min-h-screen flex justify-center items-center">
        <FaSpinner className="animate-spin text-[#C85CFF] text-3xl" />
      </div>
    );
  }

  return (
    // FIXED: هماهنگی کامل با تم رنگی پلتفرم و استفاده از سیستم لایت/دارک هوشمند داشبورد
    <div className="bg-zinc-50 dark:bg-zinc-900 text-gray-800 dark:text-zinc-100 min-h-screen flex justify-center items-center relative select-none p-4 sm:p-6 transition-colors duration-300">
      <Toaster position="top-center" />
      
      {/* شبکه‌ی پس‌زمینه ظریف و متناسب */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px]" />

      <div className="relative z-10 bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700/50 shadow-2xl rounded-3xl w-full max-w-2xl p-6 sm:p-8 transition-all duration-300">
        
        <h1 className="text-2xl sm:text-3xl font-black text-center text-gray-900 dark:text-amber-50 mb-8 flex items-center justify-center gap-2">
          <span>تکمیل و تأیید سفارش</span>
          <FaCheckCircle className="text-[#C85CFF]" size={24} />
        </h1>

        <div dir="rtl" className="space-y-6">
          {/* کارت جزئیات محصول اصلی با گرادیان رسمی پلتفرم */}
          <div className="bg-gradient-to-r from-[#C85CFF] to-[#a240d6] text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_30%,white,transparent)]"></div>
            <span className="text-xs uppercase tracking-wider font-bold opacity-75">پلن انتخابی شما</span>
            <h2 className="text-xl sm:text-2xl font-black mt-1">
              {subscription.name}
            </h2>
            <div className="mt-4 pt-3 border-t border-white/20 flex justify-between items-center">
              <span className="text-sm opacity-95">مبلغ پایه پلن:</span>
              <span className="text-lg sm:text-xl font-black">
                {priceInfo.originalPrice.toLocaleString()} تومان
              </span>
            </div>
          </div>

          {/* ساید بای ساید کدهای تخفیف و ویژگی‌ها */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-zinc-100/60 dark:bg-zinc-900/40 rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-700/30 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-amber-50 mb-3 text-sm sm:text-base flex items-center gap-2">
                  <FaInfoCircle className="text-[#C85CFF]" />
                  <span>خلاصه فاکتور</span>
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-gray-500 dark:text-zinc-400 font-medium">
                  <li>• شناسه‌ی سیستم: <span className="font-mono">{subscription.id}</span></li>
                  <li>• دوره‌ی تمدید: ۳۰ روزه مستقل</li>
                  <li>• وضعیت فنی: فعال‌سازی آنی اتوماسیون</li>
                </ul>
              </div>
            </div>

            <div className="bg-zinc-100/60 dark:bg-zinc-900/40 rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-700/30">
              <h3 className="font-bold text-gray-900 dark:text-amber-50 mb-3 text-sm sm:text-base flex items-center gap-2">
                <FaTicketAlt className="text-[#C85CFF]" />
                <span>کد تخفیف</span>
              </h3>
              <div className="space-y-2.5">
                <input
                  type="text"
                  placeholder="کد تخفیف خود را وارد کنید"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  className="w-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-800 dark:text-white placeholder-gray-400 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#C85CFF] transition-all"
                />
                <button
                  onClick={applyDiscount}
                  disabled={loading}
                  className="w-full bg-[#C85CFF] hover:bg-[#b54ee8] text-white py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-300 disabled:opacity-50 cursor-pointer shadow-md shadow-purple-500/10"
                >
                  {loading ? <FaSpinner className="animate-spin inline" /> : "اعمال کد"}
                </button>
              </div>
            </div>
          </div>

          {/* درگاه‌های بانکی و متد پرداخت */}
          <div className="bg-zinc-100/60 dark:bg-zinc-900/40 rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-700/30">
            <h3 className="font-bold text-gray-900 dark:text-amber-50 mb-3 text-sm sm:text-base flex items-center gap-2">
              <FaCreditCard className="text-[#C85CFF]" />
              <span>انتخاب شتاب‌دهنده پرداخت</span>
            </h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <button className="flex-1 flex items-center justify-between px-4 py-2.5 border-2 border-[#C85CFF] text-gray-900 dark:text-white rounded-xl bg-purple-500/5 dark:bg-purple-500/10 font-bold cursor-pointer transition-all text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <img
                    src="/imgs/ZarinPal.png" 
                    alt="zarinpal"
                    className="w-6 h-8 object-contain"
                  />
                  <span>شبکه رسمی زرین‌پال</span>
                </div>
                <span className="text-[10px] bg-[#C85CFF] text-white px-2 py-0.5 rounded-full font-medium">فعال</span>
              </button>
              <button className="flex-1 flex items-center justify-between px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 text-gray-400 rounded-xl bg-zinc-50 dark:bg-zinc-900/30 font-medium cursor-not-allowed transition-all opacity-60 text-xs sm:text-sm">
                <span>ارز دیجیتال (Crypto)</span>
                <span className="text-[9px] text-gray-400 dark:text-gray-500">به‌زودی</span>
              </button>
            </div>
          </div>

          {/* خلاصه نهایی قیمت با رنگ هماهنگ برد هوتی‌بات */}
          <div className="bg-zinc-100/90 dark:bg-zinc-900/80 rounded-2xl shadow-inner p-5 border border-zinc-200/50 dark:border-zinc-700/50 text-center">
            <h3 className="text-gray-400 dark:text-zinc-500 mb-1 text-xs font-bold">مبلغ قابل پرداخت نهایی</h3>
            <p className="text-2xl sm:text-3xl font-black text-[#C85CFF] dark:text-[#d370ff]">
              {priceInfo.finalPrice.toLocaleString()} تومان
            </p>
            {priceInfo.discount > 0 && (
              <p className="text-emerald-600 dark:text-emerald-400 mt-1.5 text-xs font-semibold">
                ({priceInfo.discount.toLocaleString()} تومان سود شما از این خرید)
              </p>
            )}
          </div>

          {/* کلید شلیک نهایی تراکنش */}
          <button
            onClick={handlePayment}
            disabled={loading}
            className="w-full cursor-pointer bg-gradient-to-r from-[#C85CFF] to-[#a240d6] hover:from-[#b54ee8] hover:to-[#9132c4] text-white py-3.5 rounded-2xl text-base sm:text-lg font-black shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <FaSpinner className="animate-spin inline" /> : "تأیید فاكتور و اتصال به درگاه بانك"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default Checkout;