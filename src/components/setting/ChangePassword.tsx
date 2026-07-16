// src/components/setting/ChangePassword.tsx

import { useState, useMemo } from "react";
import toast, { Toaster } from "react-hot-toast";
import { HiEye, HiEyeOff } from "react-icons/hi";
import { FiLoader, FiLock } from "react-icons/fi"; 
import apiClient from "../../api/apiClient"; 

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showRepeatPass, setShowRepeatPass] = useState(false);
  
  const [isSaving, setIsSaving] = useState(false);

  const calculateStrength = (password: string) => {
    let score = 0;
    if (password.length >= 8) score += 20;
    if (/[A-Z]/.test(password)) score += 20;
    if (/[a-z]/.test(password)) score += 30;
    if (/\d/.test(password)) score += 30;
    return Math.min(score, 100);
  };

  const passwordStrength = useMemo(
    () => calculateStrength(newPassword),
    [newPassword]
  );

  const handleSubmit = async () => {
    if (!oldPassword) {
      toast.error("لطفا رمز عبور فعلی خود را وارد کنید.");
      return;
    }
    
    if (newPassword.trim().length < 8) {
      toast.error("رمز عبور جدید باید حداقل 8 کاراکتر باشد");
      return;
    }
    
    if (passwordStrength < 80) {
      toast.error("قدرت رمز عبور جدید پایین است");
      return;
    }

    if (repeatPassword !== newPassword) {
      toast.error("رمز عبور جدید با تکرار آن مطابقت ندارد");
      return;
    }

    setIsSaving(true);
    try {
      await apiClient.post("/setting/change-password", {
        oldPassword,
        newPassword,
      });
      
      toast.success("رمز عبور با موفقیت تغییر کرد");
      setOldPassword("");
      setNewPassword("");
      setRepeatPassword("");

    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.error) {
        toast.error(err.response.data.error); 
      } else {
        toast.error("خطا در تغییر رمز عبور.");
      }
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const getBarColor = (percent: number) => {
    if (percent < 40) return "bg-red-500";
    if (percent < 70) return "bg-yellow-500";
    if (percent < 90) return "bg-blue-500";
    return "bg-[#C85CFF]";
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white dark:bg-zinc-800 rounded-3xl p-6 md:p-8 shadow-xl border border-gray-100 dark:border-zinc-700/40 transition-colors duration-300">
      <Toaster position="top-center" />
      
      <div className="flex flex-col items-center mb-8">
        <div className="p-4 bg-purple-50 dark:bg-zinc-700/50 rounded-2xl text-[#C85CFF] mb-4">
          <FiLock size={32} />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          تغییر رمز عبور
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 text-center px-4">
          برای امنیت بیشتر، از ترکیب حروف بزرگ، کوچک و اعداد استفاده کنید.
        </p>
      </div>

      <div className="space-y-4 w-full">
        {/* Old Password Field */}
        <div className="flex items-center justify-between bg-gray-50/80 dark:bg-zinc-900/40 border border-gray-100 dark:border-zinc-700/50 rounded-2xl p-3 transition-all focus-within:border-[#C85CFF] relative">
          <input
            dir="ltr"
            type={showOldPass ? "text" : "password"}
            placeholder="رمز عبور فعلی"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="bg-transparent outline-none w-full text-left dark:text-gray-100 px-2 text-sm placeholder:text-gray-400 placeholder:text-right"
          />
          <button
            type="button"
            onClick={() => setShowOldPass((prev) => !prev)}
            className="text-gray-400 hover:text-[#C85CFF] p-2 transition cursor-pointer"
          >
            {showOldPass ? <HiEyeOff size={18} /> : <HiEye size={18} />}
          </button>
        </div>

        {/* New Password Field */}
        <div className="flex items-center justify-between bg-gray-50/80 dark:bg-zinc-900/40 border border-gray-100 dark:border-zinc-700/50 rounded-2xl p-3 transition-all focus-within:border-[#C85CFF] relative">
          <input
            dir="ltr"
            type={showNewPass ? "text" : "password"}
            placeholder="رمز عبور جدید"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="bg-transparent outline-none w-full text-left dark:text-gray-100 px-2 text-sm placeholder:text-gray-400 placeholder:text-right"
          />
          <button
            type="button"
            onClick={() => setShowNewPass((prev) => !prev)}
            className="text-gray-400 hover:text-[#C85CFF] p-2 transition cursor-pointer"
          >
            {showNewPass ? <HiEyeOff size={18} /> : <HiEye size={18} />}
          </button>
        </div>

        {/* Password Strength Bar */}
        <div className={`overflow-hidden transition-all duration-300 ${newPassword ? 'max-h-20 opacity-100 mt-2 mb-4 px-2' : 'max-h-0 opacity-0'}`}>
          <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-2 font-medium">
            <span>قدرت رمز:</span>
            <span>{passwordStrength}%</span>
          </div>
          <div className="h-1.5 w-full bg-gray-200 dark:bg-zinc-700 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ease-out rounded-full ${getBarColor(passwordStrength)}`}
              style={{ width: `${passwordStrength}%` }}
            ></div>
          </div>
        </div>

        {/* Repeat New Password Field */}
        <div className="flex items-center justify-between bg-gray-50/80 dark:bg-zinc-900/40 border border-gray-100 dark:border-zinc-700/50 rounded-2xl p-3 transition-all focus-within:border-[#C85CFF] relative">
          <input
            dir="ltr"
            type={showRepeatPass ? "text" : "password"}
            placeholder="تکرار رمز عبور جدید"
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            className="bg-transparent outline-none w-full text-left dark:text-gray-100 px-2 text-sm placeholder:text-gray-400 placeholder:text-right"
          />
          <button
            type="button"
            onClick={() => setShowRepeatPass((prev) => !prev)}
            className="text-gray-400 hover:text-[#C85CFF] p-2 transition cursor-pointer"
          >
            {showRepeatPass ? <HiEyeOff size={18} /> : <HiEye size={18} />}
          </button>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            onClick={handleSubmit}
            disabled={isSaving}
            className="w-full py-3.5 rounded-xl cursor-pointer font-bold bg-[#C85CFF] hover:bg-[#b848ef] text-white hover:shadow-lg hover:shadow-purple-500/20 active:scale-95 transition-all duration-200 disabled:opacity-60 flex justify-center items-center gap-2"
          >
            {isSaving ? <FiLoader className="animate-spin text-lg" /> : "ذخیره رمز عبور جدید"}
          </button>
        </div>
      </div>
    </div>
  );
}