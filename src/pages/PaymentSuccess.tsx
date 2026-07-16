// hf/src/pages/PaymentSuccess.tsx

import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { HiCheckCircle } from "react-icons/hi";
import toast from "react-hot-toast";
import { useUser } from "../context/UserContext";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  
  // FIXED: Support both default Zarinpal handles and custom free bypass tracking query flags
  const refId = searchParams.get("ref_id") || searchParams.get("ref");
  const { refetch } = useUser();

  // FIXED: Using a mutable ref tracker flag to absolute-kill duplicate concurrent useEffect execution loops
  const hasFetched = useRef(false);

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      
      toast.success("اشتراک شما با موفقیت فعال شد!");
      
      // Safe execution context dispatching once on mount sequence
      if (typeof refetch === "function") {
        refetch();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // FIXED: Empty dependency array guarantees this pipeline fires strictly once on mount

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="bg-white rounded-2xl shadow-2xl p-8 sm:p-12 w-full max-w-lg text-center"
      >
        <HiCheckCircle className="text-green-500 text-7xl sm:text-8xl mx-auto mb-6" />
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
          پرداخت با موفقیت انجام شد!
        </h1>
        <p className="text-gray-600 mb-6 text-base sm:text-lg">
          اشتراک شما با موفقیت فعال گردید. از اعتماد شما سپاسگزاریم.
        </p>

        {refId && (
          <div className="bg-gray-100 rounded-lg p-4 mb-8">
            <span className="text-gray-500 text-sm">شماره پیگیری:</span>
            <p className="text-gray-900 font-bold text-lg ltr" dir="ltr">
              {refId}
            </p>
          </div>
        )}

        <Link
          to="/"
          className="w-full bg-accent hover:bg-accent/80 text-white py-3 px-6 rounded-lg font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200 inline-block"
        >
          بازگشت به داشبورد
        </Link>
      </motion.div>
    </div>
  );
}