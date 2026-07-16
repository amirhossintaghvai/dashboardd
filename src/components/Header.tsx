// src/components/Header.tsx

import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom"; 
import { FaUser, FaBell } from "react-icons/fa";
import { FiMenu, FiX, FiSettings, FiMoon, FiSun } from "react-icons/fi";
import { RiDashboard3Line } from "react-icons/ri";
import { IoLink, IoPower } from "react-icons/io5";
import { PiBookOpenText } from "react-icons/pi";
import { LuCrown } from "react-icons/lu";
import { MdOutlineSupportAgent } from "react-icons/md";
import { FaCrown } from "react-icons/fa";
import { useTheme } from "../context/ThemeContext";
import { AiOutlineBarChart } from "react-icons/ai";
import AnnouncementDD from "./header/AnnouncementDD"; 
import { useAnnouncement } from "../context/AnnouncementContext";
import { useUser } from "../context/UserContext"; 
import apiClient from "../api/apiClient"; 

const getSubscriptionColor = (type?: string): string => {
  switch (type) {
    case 'basic':
      return 'text-amber-700';
    case 'startup':
      return 'text-gray-400';
    case 'professional':
      return 'text-yellow-500';
    case 'enterprise':
      return 'text-purple-500';
    default:
      return 'text-gray-400';
  }
};

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [announcementOpen, setAnnouncementOpen] = useState(false);
  const { theme, changeTheme } = useTheme();
  const { unreadCount } = useAnnouncement(); 
  const { user, loading } = useUser(); 
  const navigate = useNavigate();

  const announcementRef = useRef<HTMLDivElement>(null);

  const menuItems = [
    { path: "/", label: "داشبورد", icon: <RiDashboard3Line /> },
    { path: "/subscribtion", label: "اشتراک‌ها", icon: <LuCrown /> },
    { path: "/connect", label: "اتصال به پلتفرم", icon: <IoLink /> },
    { path: "/stats", label: "آمار", icon: <AiOutlineBarChart /> },
    { path: "/tickets", label: "تیکت‌ها", icon: <MdOutlineSupportAgent /> },
    { path: "/guide", label: "راهنما", icon: <PiBookOpenText /> },
    { path: "/setting", label: "تنظیمات", icon: <FiSettings /> },
  ];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        announcementRef.current &&
        !announcementRef.current.contains(event.target as Node)
      ) {
        setAnnouncementOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [announcementRef]);

  const renderUserName = () => {
    if (loading) return "...";
    if (user && user.fullName) return user.fullName;
    if (user && user.phone) return user.phone;
    return "کاربر";
  };

  const handleLogout = () => {
    if (window.confirm("آیا برای خروج از حساب کاربری خود مطمئن هستید؟")) {
      localStorage.removeItem("authToken");
      navigate("/login");
    }
  };

  const getFullAvatarUrl = () => {
    if (!user || !user.avatarUrl || user.avatarUrl === '/defaults/avatar.png') {
      return null; 
    }
    if (user.avatarUrl.startsWith('http') || user.avatarUrl.startsWith('blob:')) {
      return user.avatarUrl; 
    }
    const backendBaseUrl = apiClient.defaults.baseURL?.replace('/api', ''); 
    return `${backendBaseUrl}${user.avatarUrl}`;
  };
  
  const avatarUrl = getFullAvatarUrl(); 

  return (
    <>
      {/* هدر دسکتاپ */}
      <header className="w-210 hidden md:block" dir="rtl">
        <div className="flex flex-row items-center bg-[#FFFFFF] dark:bg-zinc-900">
          <div className="flex items-center gap-3 mr-30">
            <div className="flex items-center gap-3">
              <Link to={"/setting"}>
                <div className="flex flex-row items-center justify-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center rounded-full bg-neutral-200 dark:bg-zinc-800">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <FaUser className="text-neutral-600 dark:text-gray-300" />
                    )}
                  </div>
                  <span className="font-sm text-gray-800 font-bold dark:text-amber-50">
                    {renderUserName()}
                  </span>
                  {user && user.subscriptionStatus === 'active' && (
                    <FaCrown className={`${getSubscriptionColor(user.subscriptionType)} text-lg`} />
                  )}
                </div>
              </Link>

              <div className="relative inline-block" ref={announcementRef}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAnnouncementOpen((prev) => !prev);
                  }}
                  className="relative flex items-center justify-center w-8 h-8 rounded-xl bg-gray-200 dark:bg-zinc-800 transition-colors hover:bg-gray-300 dark:hover:bg-zinc-700 shadow-md cursor-pointer"
                >
                  <FaBell className="text-purple-600 text-lg" />
                  {unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 rounded-full bg-red-600 text-[10px] text-gray-50 w-4 h-4 flex items-center justify-center">
                      {unreadCount}
                    </div>
                  )}
                </button>

                {announcementOpen && (
                  <div onClick={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()}>
                    <AnnouncementDD />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={changeTheme}
                className="flex items-center gap-2 px-2 py-2 rounded-xl transition-colors bg-gray-200 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-zinc-700 shadow-md cursor-pointer"
              >
                {theme === "dark" ? (
                  <FiSun className="text-yellow-400 text-[16px]" />
                ) : (
                  <FiMoon className="text-indigo-600 text-[16px]" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* هدر موبایل */}
      <header className="w-full block md:hidden relative" dir="rtl">
        <div className="flex flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="p-2 rounded-full bg-neutral-200 dark:bg-zinc-800"
            >
              <FiMenu className="text-neutral-600 dark:text-amber-50" size={20} />
            </button>
            <Link to={"/setting"}>
              <div className="flex flex-row items-center gap-2">
                <div className="w-9 h-9 flex items-center justify-center rounded-full bg-neutral-200 dark:bg-zinc-800">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="avatar" className="w-9 h-9 rounded-full object-cover" />
                  ) : (
                    <FaUser className="text-neutral-600 text-sm dark:text-amber-50" />
                  )}
                </div>
                <span className="text-sm font-bold text-gray-800 dark:text-amber-50">
                  {renderUserName()}
                </span>
                {user && user.subscriptionStatus === 'active' && (
                  <FaCrown className={`${getSubscriptionColor(user.subscriptionType)} text-base`} />
                )}
              </div>
            </Link>
          </div>

          <div className="relative inline-block" ref={announcementRef}>
            <button
              type="button"
              onClick={() => setAnnouncementOpen((prev) => !prev)}
              className="relative"
            >
              <FaBell
                size={32}
                className="text-purple-600 text-lg px-2 py-2 rounded-xl bg-gray-200 dark:bg-zinc-800 transition-colors hover:bg-gray-300 dark:hover:bg-zinc-700 shadow-md cursor-pointer"
              />
              {unreadCount > 0 && (
                <div className="absolute -top-1 -right-1 rounded-full bg-red-600 text-[12px] text-gray-50 w-4 h-4 text-center">
                  {unreadCount}
                </div>
              )}
            </button>
            {announcementOpen && <AnnouncementDD />}
          </div>
        </div>

        {/* منوی موبایل */}
        <div
          className={`fixed top-0 right-0 h-full w-64 bg-white dark:bg-zinc-900 shadow-xl transform transition-transform duration-300 ${
            menuOpen ? "translate-x-0" : "translate-x-full"
          } z-50 flex flex-col justify-between`}
        >
          <div>
            <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-zinc-700">
              <h2 className="font-bold text-gray-800 dark:text-amber-50 text-lg">منو</h2>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="p-2 rounded-full bg-neutral-200 dark:bg-zinc-800"
              >
                <FiX className="text-neutral-600 dark:text-amber-50" size={20} />
              </button>
            </div>
            <div className="flex flex-row items-center justify-center">
              <span className="mt-3 dark:text-gray-100">تغییر تم:</span>
              <button
                type="button"
                onClick={changeTheme}
                className="flex items-center gap-2 px-3 py-3 mr-5 mt-3 rounded-xl transition-colors bg-gray-200 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-zinc-700 shadow-md cursor-pointer"
              >
                {theme === "dark" ? (
                  <FiSun className="text-yellow-400 text-[16px]" />
                ) : (
                  <FiMoon className="text-indigo-600 text-[16px]" />
                )}
              </button>
            </div>
            <nav className="flex flex-col gap-3 p-4 text-gray-700 dark:text-amber-50">
              {menuItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                      isActive
                        ? "bg-purple-600 text-white dark:bg-purple-500"
                        : "hover:bg-neutral-200 dark:hover:bg-zinc-800"
                    }`
                  }
                >
                  {item.icon}
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="p-4 border-t border-neutral-200 dark:border-zinc-700 flex flex-col gap-2">
            <button 
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-red-600 transition-all cursor-pointer bg-transparent border-0"
            >
              <IoPower size={18} />
              خروج از حساب کاربری
            </button>
            <span className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              version 1.0.0
            </span>
          </div>
        </div>

        {menuOpen && (
          <div
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-black/40 z-40"
          ></div>
        )}
      </header>
    </>
  );
}