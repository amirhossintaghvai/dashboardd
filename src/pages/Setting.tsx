// src/pages/Setting.tsx

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { LuUserCog } from "react-icons/lu";
import { PiDevices } from "react-icons/pi";
import { MdPassword } from "react-icons/md";

import { useState } from "react";
import UserInfo from "../components/setting/UserInfo";
import Devices from "../components/setting/Devices";
import ChangePassword from "../components/setting/ChangePassword";

export default function Setting() {
  const [activeTab, setActiveTab] = useState("userinfo");

  return (
    <div className="flex flex-col md:flex-row-reverse select-none dark:bg-zinc-900 min-h-screen">
      <Sidebar />
      <div className="flex flex-col flex-1" dir="rtl">
        <div className="flex-1 md:m-3">
          <Header />

          {/* FIXED: Upgraded Tab Controller Component Architecture */}
          <div className="flex items-center justify-center mt-10 px-4">
            <div className="flex flex-row bg-gray-100/80 dark:bg-zinc-800/60 p-1.5 rounded-2xl gap-2 md:gap-4 border border-gray-200/40 dark:border-zinc-700/30 max-w-xl w-full justify-center shadow-inner">
              <button
                onClick={() => setActiveTab("userinfo")}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 md:px-6 rounded-xl font-bold transition-all duration-200 cursor-pointer text-xs md:text-sm ${
                  activeTab === "userinfo"
                    ? "bg-white dark:bg-zinc-700 text-[#5A189A] dark:text-[#C85CFF] shadow-md"
                    : "text-gray-500 hover:text-gray-700 dark:hover:text-zinc-300 hover:bg-white/40 dark:hover:bg-zinc-800/50"
                }`}
              >
                <LuUserCog className="text-base md:text-lg" />
                اطلاعات کاربری
              </button>

              <button
                onClick={() => setActiveTab("devices")}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 md:px-6 rounded-xl font-bold transition-all duration-200 cursor-pointer text-xs md:text-sm ${
                  activeTab === "devices"
                    ? "bg-white dark:bg-zinc-700 text-[#5A189A] dark:text-[#C85CFF] shadow-md"
                    : "text-gray-500 hover:text-gray-700 dark:hover:text-zinc-300 hover:bg-white/40 dark:hover:bg-zinc-800/50"
                }`}
              >
                <PiDevices className="text-base md:text-lg" />
                دستگاه‌ها
              </button>

              <button
                onClick={() => setActiveTab("password")}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 md:px-6 rounded-xl font-bold transition-all duration-200 cursor-pointer text-xs md:text-sm ${
                  activeTab === "password"
                    ? "bg-white dark:bg-zinc-700 text-[#5A189A] dark:text-[#C85CFF] shadow-md"
                    : "text-gray-500 hover:text-gray-700 dark:hover:text-zinc-300 hover:bg-white/40 dark:hover:bg-zinc-800/50"
                }`}
              >
                <MdPassword className="text-base md:text-lg" />
                تغییر رمز عبور
              </button>
            </div>
          </div>

          <div className="mt-8 pb-5 px-4 md:px-6 max-w-4xl mx-auto">
            {activeTab === "userinfo" && <UserInfo />}
            {activeTab === "devices" && <Devices />}
            {activeTab === "password" && <ChangePassword />}
          </div>

        </div>
      </div>
    </div>
  );
}