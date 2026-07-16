// hf/src/pages/PaymentFailed.tsx

import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { HiXCircle } from "react-icons/hi";

export default function PaymentFailed() {
  const [searchParams] = useSearchParams();
  const status = searchParams.get("status");

  const getMessage = () => {
    if (status === 'nok') {
      return "پرداخت توسط شما لغو شد.";
    }
    return "متاسفانه در روند پرداخت خطایی رخ داد.";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="bg-white rounded-2xl shadow-2xl p-8 sm:p-12 w-full max-w-lg text-center"
      >
        <HiXCircle className="text-red-500 text-7xl sm:text-8xl mx-auto mb-6" />
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
          پرداخت ناموفق بود
        </h1>
        <p className="text-gray-600 mb-8 text-base sm:text-lg">
          {getMessage()}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/subscribtion"
            className="w-full sm:w-auto bg-accent hover:bg-accent/80 text-white py-3 px-6 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
          >
            تلاش مجدد (بازگشت به اشتراک‌ها)
          </Link>
          <Link
            to="/"
            className="w-full sm:w-auto bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 px-6 rounded-lg font-semibold transition-all duration-200"
          >
            بازگشت به داشبورد
          </Link>
        </div>
      </motion.div>
    </div>
  );
}