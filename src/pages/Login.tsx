import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlineLockClosed,
  HiOutlinePhone,
  HiOutlineRefresh,
} from "react-icons/hi";
import { FcGoogle } from "react-icons/fc";
import toast, { Toaster } from "react-hot-toast";
import apiClient from "../api/apiClient";

// --- Configuration ---
const ADMIN_URL = "https://dashboard.hootibot.ir/admin"; 
const DASHBOARD_URL = "https://dashboard.hootibot.ir";

// --- Helper: Decode Token ---
const decodeToken = (token: string): { role: string } | null => {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [captchaCode, setCaptchaCode] = useState("");
  const [userCaptchaInput, setUserCaptchaInput] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [formData, setFormData] = useState({
    phone: "",
    password: "",
  });

  // --- Captcha Logic (Exactly matching RegisterPage) ---
  const drawCaptchaOnCanvas = useCallback((text: string) => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#f8fafc");
    gradient.addColorStop(1, "#e2e8f0");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // Noise dots
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = `rgba(${Math.random() * 100}, ${Math.random() * 100}, ${
        Math.random() * 100
      }, ${Math.random() * 0.3})`;
      ctx.fillRect(
        Math.random() * width,
        Math.random() * height,
        Math.random() * 2 + 1,
        Math.random() * 2 + 1
      );
    }
    
    // Wave lines
    ctx.strokeStyle = "rgba(100, 100, 100, 0.2)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(0, Math.random() * height);
      for (let j = 0; j < width; j += 10) {
        ctx.lineTo(j, Math.sin(j * 0.05 + i) * 5 + (height / 3) * (i + 1));
      }
      ctx.stroke();
    }
    
    // Text drawing
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const x = (width / (text.length + 1)) * (i + 1);
      const y = height / 2 + (Math.random() - 0.5) * 8;
      ctx.save();
      ctx.translate(x, y);
      const angle = (Math.random() - 0.5) * 0.4;
      ctx.rotate(angle);
      const fontSize = Math.random() * 8 + 22;
      ctx.font = `bold ${fontSize}px Arial`;
      ctx.fillStyle = `rgb(${Math.random() * 100 + 50}, ${
        Math.random() * 100 + 50
      }, ${Math.random() * 100 + 50})`;
      ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
      ctx.shadowBlur = 2;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
    
    // Random lines
    ctx.strokeStyle = "rgba(150, 150, 150, 0.3)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.lineTo(Math.random() * width, Math.random() * height);
      ctx.stroke();
    }
  }, []);

  const generateCaptcha = useCallback(() => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let captcha = "";
    for (let i = 0; i < 6; i++) {
      captcha += chars[Math.floor(Math.random() * chars.length)];
    }
    setCaptchaCode(captcha);
    setUserCaptchaInput("");
    setCaptchaError("");
    drawCaptchaOnCanvas(captcha);
  }, [drawCaptchaOnCanvas]);

  useEffect(() => {
    generateCaptcha();
  }, [generateCaptcha]);

  // --- Helpers ---
  const normalizePhoneNumber = (phone: string): string => {
    const persianToEnglish: { [key: string]: string } = {
      "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
      "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
    };
    return phone.split("").map((char) => persianToEnglish[char] || char)
              .join("").replace(/[\s\-\(\)]/g, "");
  };

  const validatePhoneNumber = (phone: string): { isValid: boolean; message: string } => {
    const cleanPhone = normalizePhoneNumber(phone);
    if (cleanPhone.length !== 11) return { isValid: false, message: "شماره موبایل باید ۱۱ رقمی باشد" };
    if (!cleanPhone.startsWith("09")) return { isValid: false, message: "شماره موبایل باید با 09 شروع شود" };
    if (!/^\d+$/.test(cleanPhone)) return { isValid: false, message: "شماره موبایل باید فقط شامل اعداد باشد" };
    return { isValid: true, message: "" };
  };

  const formatPhoneDisplay = (phone: string): string => {
    const cleanPhone = normalizePhoneNumber(phone).replace(/[\s\-\(\)]/g, "");
    if (cleanPhone.length <= 4) return cleanPhone;
    if (cleanPhone.length <= 7) return `${cleanPhone.slice(0, 4)} ${cleanPhone.slice(4)}`;
    return `${cleanPhone.slice(0, 4)} ${cleanPhone.slice(4, 7)} ${cleanPhone.slice(7)}`;
  };

  // --- Handlers ---
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const normalizedValue = normalizePhoneNumber(value);
    setFormData((prev) => ({ ...prev, phone: value })); 
    
    if (value.trim() !== "") {
      const validation = validatePhoneNumber(normalizedValue);
      setPhoneError(validation.message);
    } else {
      setPhoneError("");
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, password: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedPhone = normalizePhoneNumber(formData.phone);
    const phoneValidation = validatePhoneNumber(normalizedPhone);
    
    if (!phoneValidation.isValid) {
      setPhoneError(phoneValidation.message);
      return;
    }
    if (!formData.password) {
      toast.error("لطفاً رمز عبور را وارد کنید");
      return;
    }
    if (userCaptchaInput.toUpperCase() !== captchaCode.toUpperCase()) {
      setCaptchaError("کد امنیتی وارد شده صحیح نیست");
      generateCaptcha();
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await apiClient.post("/auth/login", {
        phone: normalizedPhone,
        password: formData.password,
      });

      const { token } = response.data;
      if (!token) throw new Error("توکن دریافت نشد");

      const decoded = decodeToken(token);
      const role = decoded?.role;

      // FIXED BUG: ذخیره هوشمند توکن با کلید اختصاصی ادمین برای تغذیه درست apiClient در داشبورد
      if (role === 'admin') {
        localStorage.setItem("adminToken", token);
      } else {
        localStorage.setItem("authToken", token);
      }
      
      toast.success("ورود موفقیت‌آمیز بود");

      // انتقال امن به لوکیشن مقصد بدون تداخل لایه‌های دسترسی
      if (role === 'admin') {
        window.location.href = `${ADMIN_URL}?token=${token}`;
      } else {
        window.location.href = DASHBOARD_URL;
      }

    } catch (err: any) {
      setIsLoading(false);
      generateCaptcha(); 
      
      if (err.response && err.response.data) {
        toast.error(err.response.data.message || "خطا در ورود");
        
        if (err.response.data.action === "GOTO_VERIFY") {
           setTimeout(() => {
             window.location.href = `/verify-account?phone=${normalizedPhone}`;
           }, 1500);
        }
      } else {
        toast.error("خطا در برقراری ارتباط با سرور.");
      }
    }
  };

  const handleGoogleLogin = () => {
    toast.error("ورود با گوگل فعلاً پیاده‌سازی نشده است.");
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
              <HiOutlineLockClosed className="size-8 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">خوش آمدید</h1>
            <p className="text-gray-600">لطفا وارد حساب خود شوید</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Phone Input */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-2">شماره تلفن</label>
              <div className="relative">
                <input
                  id="phone"
                  name="phone"
                  type="text"
                  required
                  value={formData.phone ? formatPhoneDisplay(formData.phone) : ""} 
                  onChange={handlePhoneChange}
                  className={`w-full px-4 pr-12 py-3 border rounded-lg ${
                    phoneError ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="۰۹۱۲-XXX-XXXX"
                  dir="ltr"
                  maxLength={13}
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <HiOutlinePhone className="size-5 text-gray-400" />
                </div>
              </div>
              {phoneError && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  {phoneError}
                </p>
              )}
              {!phoneError && normalizePhoneNumber(formData.phone).length === 11 && (
                <p className="text-green-600 text-sm mt-1 flex items-center">
                  <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  شماره موبایل معتبر است
                </p>
              )}
            </motion.div>

            {/* Password Input */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-2">رمز عبور</label>
              <div className="relative">
                <div className="absolute right-3 pr-2 top-1/2 transform -translate-y-1/2 z-[1]">
                  <HiOutlineLockClosed className="size-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={handlePasswordChange}
                  className="w-full pl-10 py-3 mr-3 pr-12 border border-gray-300 rounded-lg"
                  placeholder="رمز عبور خود را وارد کنید"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="cursor-pointer absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <HiOutlineEye className="size-5" /> : <HiOutlineEyeOff className="size-5" />}
                </button>
              </div>
            </motion.div>

            {/* Captcha */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-2">کد امنیتی</label>
              <div className="flex gap-3 items-center">
                <div className="flex-1 flex justify-center">
                  <canvas
                    ref={canvasRef}
                    width={150}
                    height={50}
                    className="border border-gray-300 rounded-lg bg-gray-50 cursor-pointer"
                    onClick={generateCaptcha}
                    title="کلیک برای تغییر کد"
                  />
                </div>
                <button
                  type="button"
                  onClick={generateCaptcha}
                  className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                  title="تغییر کد امنیتی"
                >
                  <HiOutlineRefresh className="size-5" />
                </button>
              </div>
              <div className="mt-2">
                <input
                  type="text"
                  value={userCaptchaInput}
                  onChange={(e) => setUserCaptchaInput(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                  placeholder="کد را وارد کنید"
                  dir="ltr"
                />
                {captchaError && <p className="text-red-500 text-sm mt-1">{captchaError}</p>}
              </div>
            </motion.div>

            {/* Submit Button */}
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              type="submit"
              disabled={isLoading || !!phoneError}
              className="w-full bg-accent hover:bg-accent/80 cursor-pointer text-white py-3 px-4 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  درحال ورود
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                </div>
              ) : (
                "ورود"
              )}
            </motion.button>
          </form>

          {/* Divider */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="my-6 flex items-center"
          >
            <div className="flex-1 border-t border-gray-300"></div>
            <span className="px-4 text-sm text-gray-500">یا</span>
            <div className="flex-1 border-t border-gray-300"></div>
          </motion.div>

          {/* Google Button */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            onClick={handleGoogleLogin}
            className="w-full bg-white border border-gray-300 hover:border-gray-400 hover:bg-gray-50 cursor-pointer text-gray-700 py-3 px-4 rounded-lg font-medium shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center gap-3"
          >
            <FcGoogle className="size-5" />
            <span>ادامه با گوگل</span>
          </motion.button>

          {/* Register Link */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            className="mt-6"
          >
            <p className="text-center text-gray-600 text-sm">
              حساب کاربری ندارید؟{" "}
              <Link
                to="/register"
                className="text-accent hover:text-blue-800 font-semibold transition-colors"
              >
                ایجاد حساب
              </Link>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}