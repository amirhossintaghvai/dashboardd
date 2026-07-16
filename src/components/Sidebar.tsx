// src/components/Sidebar.tsx

import { useLocation, Link, useNavigate } from "react-router-dom";
import { FiSettings, FiChevronRight, FiChevronLeft } from "react-icons/fi";
import { RiDashboard3Line } from "react-icons/ri";
import { IoLink } from "react-icons/io5";
import { PiBookOpenText } from "react-icons/pi";
import { IoPower } from "react-icons/io5";
import { LuCrown } from "react-icons/lu";
import { MdOutlineSupportAgent } from "react-icons/md";
import { AiOutlineBarChart } from "react-icons/ai";
import { useEffect } from "react";
import { useSidebar } from "../context/SidebarContext"; // FIXED: استفاده از هوک کانتکست گلوبال

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // FIXED: خواندن وضعیت استیت از کانتکست
  const { isSidebarOpen, setIsSidebarOpen } = useSidebar();

  const navItems = [
    { label: "صفحه اصلی", href: "/", icon: <RiDashboard3Line size={20} /> },
    { label: "خرید اشتراک", href: "/subscribtion", icon: <LuCrown size={20} /> },
    { label: "اتصال به پلتفرم", href: "/connect", icon: <IoLink size={20} /> },
    { label: "آمار", href: "/stats", icon: <AiOutlineBarChart size={20} /> },
    { label: "تیکت ها", href: "/tickets", icon: <MdOutlineSupportAgent size={20} /> },
    { label: "راهنما", href: "/guide", icon: <PiBookOpenText size={20} /> },
  ];

  // FIXED ROUTING HOOK: بررسی داینامیک آدرس بار؛ صفحه اصلی سایدبار باز، بقیه صفحات سایدبار خودکار بسته می‌شود
  useEffect(() => {
    if (location.pathname === "/") {
      setIsSidebarOpen(true);
    } else {
      setIsSidebarOpen(false);
    }
  }, [location.pathname, setIsSidebarOpen]);

  const handleLogout = () => {
    if (window.confirm("آیا برای خروج از حساب کاربری خود مطمئن هستید؟")) {
      localStorage.removeItem("authToken"); 
      navigate("/login"); 
    }
  };

  return (
    <div
      dir="rtl"
      className={`hidden md:flex flex-col justify-between bg-white h-screen border-l border-gray-100 dark:bg-zinc-900 dark:border-l dark:border-[#C85CFF]/30 transition-all duration-300 relative ${
        isSidebarOpen ? "w-64" : "w-20"
      }`}
    >
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="absolute top-7 -left-3.5 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-500 dark:text-gray-300 p-1 rounded-full shadow-md z-50 cursor-pointer hover:text-[#5A189A] dark:hover:text-[#C85CFF] transition-all"
      >
        {isSidebarOpen ? <FiChevronRight size={16} /> : <FiChevronLeft size={16} />}
      </button>

      <div>
        <a href="https://dashboard.hootibot.ir/" target="_blank" rel="noopener noreferrer" className="block overflow-hidden">
          {/* FIXED: اصلاح تراز هدر لوگو در حالت بسته برای سنتر شدن کامل تصویر هوتی‌بات */}
          <div className={`flex items-center py-6 transition-all duration-300 ${isSidebarOpen ? "px-6 justify-start" : "px-0 justify-center"}`}>
            <img src="/imgs/hootibot.png" alt="logo hootibot" className="w-8 h-8 shrink-0"/>
            <h3 className={`text-xl font-black dark:text-amber-50 mr-2 transition-all duration-200 whitespace-nowrap ${
              isSidebarOpen ? "opacity-100 translate-x-0" : "opacity-0 pointer-events-none translate-x-4 w-0"
            }`}>
              <span className="text-[#5A189A]">هوتی</span> بات
            </h3>
          </div>
        </a>

        {/* FIXED: تنظیم کل لایه‌ها روی پدینگ یکنواخت px-3 برای سنتر ماندن آیکون‌ها */}
        <ul className="flex flex-col space-y-2 text-gray-600 px-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <li key={item.href} className="w-full flex justify-center">
                <Link
                  to={item.href}
                  title={!isSidebarOpen ? item.label : ""}
                  // FIXED: کلاس item-center و justify-center تعادل آیکون‌ها را در حالت عرض ۱۲ فیکس نگه می‌دارد
                  className={`flex items-center gap-3 py-3 rounded-xl transition-all duration-200 dark:text-amber-50 font-bold text-sm overflow-hidden ${
                    isSidebarOpen ? "w-full text-right px-4" : "w-12 justify-center px-0"
                  } ${
                    isActive
                      ? "bg-[#C85CFF] text-white shadow-md shadow-purple-500/20"
                      : "hover:bg-purple-50 dark:hover:bg-zinc-800 hover:text-[#5A189A]" 
                  }`}
                >
                  <div className="shrink-0 flex items-center justify-center">{item.icon}</div>
                  <span className={`transition-all duration-200 whitespace-nowrap ${
                    isSidebarOpen ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
                  }`}>
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex flex-col items-center text-gray-600 border-t border-gray-100 dark:border-zinc-800/80 px-3">
        <div className="flex flex-col items-center pt-4 mb-5 space-y-3 w-full">
          <Link to={"/setting"} className="w-full flex justify-center" title={!isSidebarOpen ? "تنظیمات" : ""}>
            {/* FIXED: سنتر کردن دکمه تنظیمات با ساختار آیکون منوهای بالا */}
            <button className={`flex items-center gap-3 hover:bg-purple-50 dark:hover:bg-zinc-800 hover:text-[#5A189A] cursor-pointer dark:text-amber-50 py-2.5 rounded-xl transition-all duration-200 font-bold text-sm overflow-hidden ${
              isSidebarOpen ? "w-full text-right px-4" : "w-12 justify-center px-0"
            }`}>
              <div className="shrink-0 flex items-center justify-center"><FiSettings size={20} /></div>
              <span className={`transition-all duration-200 whitespace-nowrap ${
                isSidebarOpen ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
              }`}>
                تنظیمات
              </span>
            </button>
          </Link>

          {/* FIXED: تراز کردن کامل دکمه خروج از حساب در ساب‌فوتر برای مچ شدن با بقیه گریدها */}
          <button 
            onClick={handleLogout} 
            title={!isSidebarOpen ? "خروج از حساب" : ""}
            className={`flex items-center gap-3 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600 cursor-pointer dark:text-amber-50 py-2.5 rounded-xl transition-all duration-200 font-bold text-sm overflow-hidden ${
              isSidebarOpen ? "w-full text-right px-4" : "w-12 justify-center px-0"
            }`}
          >
            <div className="shrink-0 flex items-center justify-center"><IoPower size={20} /></div>
            <span className={`transition-all duration-200 whitespace-nowrap ${
              isSidebarOpen ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
            }`}>
              خروج از حساب
            </span>
          </button>
          
          <div className="flex items-center justify-center w-full pt-2 overflow-hidden h-4">
            <span className={`text-[10px] text-gray-400 dark:text-gray-500 text-center font-sans tracking-wide transition-all ${
              isSidebarOpen ? "opacity-100" : "opacity-0 scale-75"
            }`}>
              version 1.0.0
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}