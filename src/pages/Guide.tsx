// src/pages/Guide.tsx

import { useState } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import VideoGuide from "../components/guide/VideoGuide";
import FAQ from "../components/guide/FAQ";

export default function Guide() {
  const [activeTab, setActiveTab] = useState("guide");

  return (
    // FIXED: قفل کردن ارتفاع کل صفحه به اندازه دید مانیتور و جلوگیری از اسکرول خوردن سایدبار
    <div className="flex flex-col md:flex-row-reverse select-none dark:bg-zinc-900 h-screen overflow-hidden">
      <Sidebar />
      
      {/* FIXED: مهار بخش اصلی محتوا و ایزوله کردن اسکرول عمودی فقط برای این بخش */}
      <div className="flex flex-col flex-1 h-full overflow-hidden" dir="rtl">
        <div className="flex flex-col flex-1 md:m-3 overflow-hidden">
          <Header />
          
          <h2 className="text-2xl md:text-3xl font-bold p-5 md:mt-2 dark:text-amber-50 md:text-right shrink-0">
            راهنما
          </h2>
          
          <div className="flex flex-col items-center flex-1 min-h-0">
            {/* تب‌ها */}
            <div className="flex flex-row gap-10 text-gray-400 dark:text-gray-300 shrink-0">
              <button
                onClick={() => setActiveTab("guide")}
                className={`flex items-center gap-2 pb-2 border-b-2 transition-colors cursor-pointer text-sm md:text-base font-semibold ${
                  activeTab === "guide"
                    ? "border-[#C85CFF] text-[#9d46c9]"
                    : "border-transparent hover:text-[#9446bb]"
                }`}
              >
                آموزش ویدیویی
              </button>

              <button
                onClick={() => setActiveTab("faq")}
                className={`flex items-center gap-2 pb-2 border-b-2 transition-colors cursor-pointer text-sm md:text-base font-semibold ${
                  activeTab === "faq"
                    ? "border-[#C85CFF] text-[#9d46c9]"
                    : "border-transparent hover:text-[#9446bb]"
                }`}
              >
                سوالات متداول
              </button>
            </div>

            <div className="w-full flex-1 overflow-y-auto mt-5 px-4 md:px-8 pb-6 hide-scrollbar min-h-0">
              <div className="max-w-4xl mx-auto">
                {activeTab === "guide" && <VideoGuide />}
                {activeTab === "faq" && <FAQ />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}