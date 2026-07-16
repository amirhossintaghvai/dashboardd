import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { HiOutlineMail } from "react-icons/hi";
import apiClient from "../api/apiClient";
import toast, { Toaster } from "react-hot-toast";

// Configurable length for the OTP verification code
const CODE_LENGTH = 5;

export default function VerifyAccount() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [resendTimer, setResendTimer] = useState(120);
  const navigate = useNavigate();
  const location = useLocation();

  const phone = location.state?.phone;

  // Initialize state array based on CODE_LENGTH
  const [verificationCode, setVerificationCode] = useState<string[]>(
    new Array(CODE_LENGTH).fill("")
  );
  
  // Ref array to manage focus between input fields
  const inputRefs = useRef<HTMLInputElement[]>([]);

  // Validate phone state on mount; redirect if missing
  useEffect(() => {
    if (!phone) {
      toast.error("شماره تلفنی یافت نشد، بازگشت به صفحه ثبت نام.");
      navigate("/register");
    } else {
      // Auto-focus the first input field
      inputRefs.current[0]?.focus();
    }
  }, [phone, navigate]);

  // Countdown timer logic for OTP resend functionality
  useEffect(() => {
    let interval: ReturnType<typeof setTimeout>;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  // --- Main handler to submit the verification code to backend ---
  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Concatenate array elements and trim whitespace
    const code = verificationCode.join("").trim();
    
    if (code.length < CODE_LENGTH) {
      toast.error(`کد تایید باید ${CODE_LENGTH} رقم باشد`);
      return;
    }

    setIsLoading(true);
    
    try {
      await apiClient.post("/auth/verify-registration", {
        phone: phone,
        otpCode: code 
      });

      toast.success("حساب کاربری شما با موفقیت تایید شد! در حال انتقال به صفحه ورود...");
      
      setTimeout(() => {
          navigate("/login");
      }, 2000);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      // Display backend error messages if available
      if (err.response && err.response.data && err.response.data.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("خطا در برقراری ارتباط با سرور.");
      }
      console.error(err);
      setIsLoading(false);
      
      // Reset inputs and focus back to the first field on failure
      setVerificationCode(new Array(CODE_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
    } 
  };

  // --- Handle keystrokes and automatic focus progression ---
  const handleCodeChange = (value: string, index: number) => {
    // Only accept numeric inputs
    if (!/^\d?$/.test(value)) return;

    const newCode = [...verificationCode];
    newCode[index] = value;
    setVerificationCode(newCode);

    // Auto-advance focus to the next input field
    if (value !== "" && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // --- Handle Backspace behavior for seamless backward navigation ---
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Backspace" && verificationCode[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // --- Handle paste events (e.g., copying OTP directly from SMS) ---
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData
      .getData("text")
      .trim()
      .slice(0, CODE_LENGTH); // Restrict payload to exact required length

    // Ensure the pasted content is purely numeric
    if (/^\d+$/.test(pastedData)) { 
      const newCode = new Array(CODE_LENGTH).fill("");
      pastedData.split("").forEach((char, index) => {
        newCode[index] = char;
      });
      setVerificationCode(newCode);
      
      // Focus on the last filled input or the absolute last input field
      const lastFilledIndex = Math.min(pastedData.length - 1, CODE_LENGTH - 1);
      inputRefs.current[lastFilledIndex]?.focus();

      // Trigger final submission if paste length is complete (Optional UX upgrade)
      if (pastedData.length === CODE_LENGTH) {
         inputRefs.current[CODE_LENGTH - 1]?.focus();
      }
    }
  };

  // --- Handle OTP resend request ---
  const resendCode = async () => {
    if (resendTimer > 0 || isSendingCode) return;
    
    setIsSendingCode(true);
    
    try {
      await apiClient.post("/auth/resend-verification-otp", { phone });
      
      setIsSendingCode(false);
      setVerificationCode(new Array(CODE_LENGTH).fill(""));
      setResendTimer(120); // Reset countdown timer
      toast.success("کد مجدداً ارسال شد");
      inputRefs.current[0]?.focus();

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err: unknown) {
      setIsSendingCode(false);
      toast.error("خطا در ارسال مجدد کد.");
    }
  };

  // --- Helper: Format seconds into MM:SS ---
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // --- Helper: Standardize phone number display structure ---
  const formatPhoneDisplay = (phone: string): string => {
    if (!phone) return "";
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, "");
    if (cleanPhone.length <= 4) return cleanPhone;
    if (cleanPhone.length <= 7) return `${cleanPhone.slice(0, 4)} ${cleanPhone.slice(4)}`;
    return `${cleanPhone.slice(0, 4)} ${cleanPhone.slice(4, 7)} ${cleanPhone.slice(7)}`;
  };

  return (
    <div className="min-h-screen py-4 overflow-x-hidden bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <Toaster position="top-center" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md mx-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-8">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="size-16 bg-accent rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <HiOutlineMail className="size-8 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              تایید حساب کاربری
            </h1>
            <p className="text-gray-600">
              کد تایید ارسال شده را وارد کنید
            </p>
          </div>

          <motion.form
            key="step2"
            initial={{ opacity: 0, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            onSubmit={handleSubmitVerification}
            className="space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {/* FIXED: Wrapped the phone output in a ltr span to prevent RTL scramble rendering */}
              <label className="block text-sm font-medium text-gray-700 mb-4 text-center leading-relaxed">
                کد {CODE_LENGTH} رقمی ارسال شده به
                <span dir="ltr" className="inline-block mx-2 font-bold tracking-widest text-accent">
                  {formatPhoneDisplay(phone)}
                </span>
                را وارد کنید
              </label>

              <div 
                className="flex flex-row-reverse justify-center gap-3"
                dir="rtl"
                onPaste={handlePaste} 
              >
                {verificationCode.map((digit, index) => (
                  <input
                    key={index}
                    id={`code-${index}`}
                    ref={(el) => { if (el) inputRefs.current[index] = el; }}
                    type="text" 
                    inputMode="numeric" 
                    maxLength={1}
                    value={digit}
                    onChange={(e) =>
                      handleCodeChange(e.target.value, index)
                    }
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-300 rounded-lg focus:border-accent transition-all duration-200"
                    dir="ltr"
                  />
                ))}
              </div>
              <div className="text-center mt-4">
                <button
                  type="button"
                  onClick={resendCode}
                  disabled={isSendingCode || resendTimer > 0}
                  className="cursor-pointer text-accent hover:text-blue-800 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mx-auto transition-colors"
                >
                  {isSendingCode
                    ? "درحال ارسال مجدد..."
                    : resendTimer > 0
                    ? `ارسال مجدد پس از ${formatTime(resendTimer)}`
                    : "ارسال مجدد کد"}
                </button>
              </div>
            </motion.div>

            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              type="submit"
              disabled={
                isLoading || verificationCode.some((digit) => digit === "")
              }
              className="w-full bg-accent hover:bg-blue-700 cursor-pointer text-white py-3 px-4 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  درحال تایید
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                </div>
              ) : (
                "تایید و ادامه"
              )}
            </motion.button>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
              className="mt-6"
            >
              <p className="text-center text-gray-600 text-sm">
                اشتباه ثبت نام کردید؟{" "}
                <Link
                  to="/register"
                  className="text-accent hover:text-accent/80 font-semibold transition-colors"
                >
                  بازگشت
                </Link>
              </p>
            </motion.div>
            
          </motion.form>
          
        </div>
      </motion.div>
    </div>
  );
}