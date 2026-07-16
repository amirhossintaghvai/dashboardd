// src/pages/Connect.tsx

import { FaInstagram, FaPlay, FaRegPaperPlane, FaSpinner, FaCopy, FaCheck } from "react-icons/fa";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { AiOutlineGlobal } from "react-icons/ai";
import FaBale from "/bale.svg";
import { useState, useEffect, useRef } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useConnection } from "../context/ConnectionContext";
import { FiMaximize2, FiMinus, FiX } from "react-icons/fi";
import apiClient from "../api/apiClient";

type PlatformStatus = 'active' | 'inactive' | 'error';

interface Platform {
  id: number;
  type: 'telegram' | 'website' | 'bale' | string;
  token: string | null;
  domain: string | null;
  status: PlatformStatus;
  widgetId?: string | null;
  userId?: string | null;
}

export default function Connect() {
  const [selected, setSelected] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const [telegramLoading, setTelegramLoading] = useState(false);
  const [baleLoading, setBaleLoading] = useState(false);
  const [websiteLoading, setWebsiteLoading] = useState(false);
  const [supportLoading, setSupportLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const [token, setToken] = useState("");
  const [baleToken, setBaleToken] = useState("");
  const [websiteDomain, setWebsiteDomain] = useState("");
  const [chatColor, setChatColor] = useState("#8B3BF6");
  const [defaultLogo, setDefaultLogo] = useState(true);
  const [customLogo, setCustomLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [chatboxName, setChatboxName] = useState("چت با هوش مصنوعی");
  const [welcomeMessage, setWelcomeMessage] = useState("سلام چطور می‌تونم بهتون کمک کنم؟");

  const [savedWidgetId, setSavedWidgetId] = useState<string | null>(null);
  const [isSettingsSaved, setIsSettingsSaved] = useState(false);

  const connectionContext = useConnection();
  const isTelegramConnected = connectionContext?.isTelegramConnected || false;
  const setIsTelegramConnected = connectionContext?.setIsTelegramConnected || (() => {});
  const isInstagramConnected = connectionContext?.isInstagramConnected || false;
  const isWebsiteConnected = connectionContext?.isWebsiteConnected || false;
  const setIsWebsiteConnected = connectionContext?.setIsWebsiteConnected || (() => {});

  const [isBaleConnected, setIsBaleConnected] = useState(false);
  const hasFetchedRef = useRef(false);

  const isValidTelegramToken = (inputToken: string): boolean => {
    if (!inputToken || inputToken.trim() === "") return false;
    return inputToken.trim().includes(":");
  };

  const isValidBaleToken = (inputToken: string): boolean => {
    if (!inputToken || inputToken.trim() === "") return false;
    return inputToken.trim().length >= 20;
  };

  const sanitizeDomain = (raw: string): string => {
    return raw
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/\/+$/, "")
      .toLowerCase();
  };

  const isValidDomain = (domain: string): boolean => {
    const sanitized = sanitizeDomain(domain);
    return /^[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?(\.[a-z]{2,})+$/.test(sanitized);
  };

  useEffect(() => {
    if (!hasFetchedRef.current) {
      hasFetchedRef.current = true;
      const fetchPlatformStatus = async () => {
        try {
          const response = await apiClient.get<Platform[]>("https://dashboard.hootibot.ir/back/api/platforms");
          
          response.data.forEach(platform => {
            if (platform.type === 'telegram') {
              setIsTelegramConnected(platform.status === 'active');
              if (platform.token) setToken(platform.token);
            } else if (platform.type === 'bale') {
              setIsBaleConnected(platform.status === 'active');
              if (platform.token) setBaleToken(platform.token);
            } else if (platform.type === 'website') {
              const isActive = platform.status === 'active';
              setIsWebsiteConnected(isActive);
              
              if (platform.domain) setWebsiteDomain(platform.domain);
              
              if (platform.token) {
                try {
                  const parsedConfig = JSON.parse(platform.token);
                  if (parsedConfig.botName) setChatboxName(parsedConfig.botName);
                  if (parsedConfig.welcomeMessage) setWelcomeMessage(parsedConfig.welcomeMessage);
                  if (parsedConfig.themeColor) setChatColor(parsedConfig.themeColor);
                  if (parsedConfig.logoType) {
                    const isDefault = parsedConfig.logoType === "default";
                    setDefaultLogo(isDefault);
                    if (!isDefault && parsedConfig.logoUrl) {
                      setLogoPreview(parsedConfig.logoUrl);
                    }
                  }
                } catch (e) {
                  console.error("Token notation parsing skipped:", e);
                }
              }
              
              if (platform.widgetId || platform.userId) {
                setSavedWidgetId(platform.widgetId || platform.userId || null);
                if (isActive) setIsSettingsSaved(true);
              }
            }
          });
        } catch (err) {
          console.error("Error fetching platform statuses:", err);
        }
      };
      fetchPlatformStatus();
    }
  }, [setIsTelegramConnected, setIsWebsiteConnected]);

  const openModal = (item: any) => {
    if (item.disabled) return;
    setSelected(item);
    setIsOpen(true);
    setIsPlaying(false);
  };

  const closeModal = () => {
    setIsOpen(false);
    setSelected(null);
    setIsPlaying(false);
  };

  const sendSupportTicketRequest = async () => {
    setSupportLoading(true);
    try {
      const formData = new FormData();
      formData.append("subject", "درخواست راهنمایی جهت فعال‌سازی ویجت وب‌سایت");
      formData.append("message", `سلام، من در حال اتصال پلتفرم وب‌سایت با دامنه (${websiteDomain || "ثبت نشده"}) به هوتی‌بات هستم و نیاز به راهنمایی فنی یا تست اسکریپت دارم. لطفاً این مکاتبه را بررسی کنید.`);
      formData.append("department", "پشتیبانی");
      formData.append("priority", "high");

      await apiClient.post("/tickets", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      toast.success("تیکت پشتیبانی با موفقیت ثبت شد. می‌توانید آن را در بخش تیکت‌ها دنبال کنید.");
    } catch (err: any) {
      console.error(err);
      toast.error("خطا در ایجاد تیکت آنلاین. لطفاً دوباره تلاش کنید.");
    } finally {
      setSupportLoading(false);
    }
  };

  const handleConnectTelegram = async () => {
    if (!isValidTelegramToken(token)) {
      toast.error("لطفاً یک توکن معتبر تلگرام وارد کنید.");
      return;
    }
    setTelegramLoading(true);
    try {
      await apiClient.post("/platforms/connect/telegram", { token: token.trim() });
      setIsTelegramConnected(true);
      toast.success("ربات تلگرام با موفقیت فعال شد.");
      closeModal();
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "خطا در اتصال به سرور تلگرام.");
    } finally {
      setTelegramLoading(false);
    }
  };

  const handleConnectBale = async () => {
    if (!isValidBaleToken(baleToken)) {
      toast.error("لطفاً یک توکن معتبر بله وارد کنید.");
      return;
    }
    setBaleLoading(true);
    try {
      await apiClient.post("/platforms/connect/bale", { token: baleToken.trim() });
      setIsBaleConnected(true);
      toast.success("ربات بله با موفقیت فعال شد.");
      closeModal();
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "خطا در اتصال به پیام‌رسان بله.");
    } finally {
      setBaleLoading(false);
    }
  };

  // FIXED: بازنویسی کامل متد جهت ارسال پکت به صورت FormData خالص برای آپلود و پیوند فیزیکی لوگو سفارشی
  const handleConnectWebsite = async () => {
    const cleanDomain = sanitizeDomain(websiteDomain);
    if (!cleanDomain) {
      toast.error("لطفاً دامنه وب‌سایت خود را وارد کنید.");
      return;
    }
    if (!isValidDomain(cleanDomain)) {
      toast.error("فرمت دامنه نادرست است. مثال: example.com");
      return;
    }

    setWebsiteLoading(true);
    setIsSettingsSaved(false);
    
    try {
      const formData = new FormData();
      formData.append("domain", cleanDomain);
      formData.append("botName", chatboxName);
      formData.append("welcomeMessage", welcomeMessage);
      formData.append("themeColor", chatColor);
      formData.append("logoType", defaultLogo ? "default" : "custom");
      
      if (!defaultLogo && customLogo) {
        formData.append("logo", customLogo);
      }

      const res = await apiClient.post("https://dashboard.hootibot.ir/back/api/platforms/set-widget-config", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      setIsWebsiteConnected(true);
      setIsSettingsSaved(true);
      
      if (res.data?.widget_id) {
        setSavedWidgetId(res.data.widget_id);
      }
      setWebsiteDomain(cleanDomain);
      toast.success("تنظیمات اختصاصی ویجت چت با موفقیت ذخیره شد.");
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "خطا در ذخیره‌سازی پیکربندی ویجت وب‌سایت.");
    } finally {
      setWebsiteLoading(false);
    }
  };

  const copyScriptCode = () => {
    if (!isSettingsSaved || !savedWidgetId) {
      toast.error("لطفاً ابتدا تنظیمات را ذخیره کنید، سپس کد را کپی کنید.");
      return;
    }
    const scriptCode = buildScriptTag();
    navigator.clipboard.writeText(scriptCode);
    setIsCopied(true);
    toast.success("کد اسکریپت با موفقیت کپی شد.", { position: "top-center", duration: 2000 });
    setTimeout(() => setIsCopied(false), 3000);
  };

  const buildScriptTag = (): string => {
    const cleanDomain = sanitizeDomain(websiteDomain);
    return `<script src="https://app.hootibot.ir/back/public/chat-widget.js" data-token="${savedWidgetId ?? ''}" data-domain="${cleanDomain}" async></script>`;
  };

  const resetToDefault = () => {
    setChatColor("#8B3BF6");
    setChatboxName("چت با هوش مصنوعی");
    setWelcomeMessage("سلام چطور می‌تونم بهتون کمک کنم؟");
    setDefaultLogo(true);
    setCustomLogo(null);
    setLogoPreview("");
    setIsSettingsSaved(false);
    toast.success("تنظیمات به حالت پیش‌فرض بازگشت.", { position: "top-center", duration: 2000 });
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("لطفاً یک فایل تصویری انتخاب کنید.", { position: "top-center", duration: 3000 });
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error("حجم فایل باید کمتر از ۲ مگابایت باشد.", { position: "top-center", duration: 3000 });
        return;
      }
      setCustomLogo(file);
      setIsSettingsSaved(false);
      const reader = new FileReader();
      reader.onload = (e) => setLogoPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeCustomLogo = () => {
    setCustomLogo(null);
    setLogoPreview("");
    setIsSettingsSaved(false);
  };

  const handleColorChange = (val: string) => { setChatColor(val); setIsSettingsSaved(false); };
  const handleNameChange = (val: string) => { setChatboxName(val); setIsSettingsSaved(false); };
  const handleWelcomeChange = (val: string) => { setWelcomeMessage(val); setIsSettingsSaved(false); };
  const handleDomainChange = (val: string) => { setWebsiteDomain(val); setIsSettingsSaved(false); };

  const ConnectPlatforms = [
    { id: 3, name: "تلگرام", icon: <FaRegPaperPlane size={22} />, disabled: false },
    { id: 4, name: "وبسایت", icon: <AiOutlineGlobal size={22} />, disabled: false },
    { id: 2, name: "بله", icon: <img src={FaBale} alt="بله" width={22} height={22} className="brightness-0 invert" />, disabled: false },
    { id: 1, name: "اینستاگرام", icon: <FaInstagram size={22} />, disabled: true },
  ];

  const scriptPreview = isSettingsSaved && savedWidgetId
    ? buildScriptTag()
    : `<script src="https://app.hootibot.ir/back/public/chat-widget.js" data-token="[پس از ذخیره تنظیمات نمایان می‌شود]" data-domain="${sanitizeDomain(websiteDomain) || 'example.com'}" async></script>`;

  return (
    <div className="flex flex-row-reverse select-none">
      <Toaster position="top-center" />
      <Sidebar />
      <div className="flex flex-row flex-1 dark:bg-zinc-900" dir="rtl">
        <div className="h-100 flex-1 md:m-3">
          <Header />
          <h2 className="text-2xl md:text-3xl font-bold p-5 md:mt-5 dark:text-amber-50 md:text-right">
            اتصال به پلتفرم
          </h2>

          <div className="flex flex-col mt-20 md:flex-row items-center justify-center md:space-x-5 md:mt-30">
            {ConnectPlatforms.map((item) => {
              const isConnected =
                (item.name === "تلگرام" && isTelegramConnected) ||
                (item.name === "اینستاگرام" && isInstagramConnected) ||
                (item.name === "وبسایت" && isWebsiteConnected) ||
                (item.name === "بله" && isBaleConnected);

              const isDisabled = item.disabled;

              return (
                <div
                  onClick={() => openModal(item)}
                  key={item.id}
                  className={`relative flex flex-row m-2 items-center justify-between h-30 w-70 py-5 px-3 rounded-2xl transition-all duration-300 ease-in-out 
                    ${
                      isDisabled
                        ? "bg-gray-400/20 border border-gray-500/50 cursor-not-allowed opacity-60"
                        : isConnected
                        ? "bg-gradient-to-r from-green-500/20 to-emerald-500/10 border border-green-400 hover:shadow-[0_8px_35px_rgba(34,197,94,0.25)] cursor-pointer"
                        : "bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-purple-700/50 hover:shadow-[0_8px_35px_rgba(99,102,241,0.25)] cursor-pointer"
                    }
                    backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.12)] ${!isDisabled && "hover:scale-[1.03]"}`}
                >
                  <div className="flex flex-col justify-center text-gray-800 dark:text-gray-200">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      {item.name}
                      {isConnected && <span className="text-green-400 text-sm font-semibold">(متصل)</span>}
                      {isDisabled && <span className="text-gray-400 text-sm font-semibold">(به زودی)</span>}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {isDisabled
                        ? `اتصال ${item.name} `
                        : isConnected
                        ? `اتصال ${item.name} فعال است`
                        : `جهت اتصال به ${item.name} اینجا کلیک کنید`}
                    </p>
                  </div>

                  <div
                    className={`flex items-center justify-center p-3 rounded-xl shadow-md text-white
                    ${
                      isDisabled
                        ? "bg-gradient-to-tr from-gray-500 to-gray-400"
                        : isConnected
                        ? "bg-gradient-to-tr from-green-500 to-emerald-400"
                        : "bg-gradient-to-tr from-purple-600 to-purple-400"
                    }`}
                  >
                    {item.icon}
                  </div>
                </div>
              );
            })}

            {/* Modals Container */}
            {isOpen && (
              <div
                onClick={closeModal}
                className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50"
              >
                {selected?.name === "تلگرام" ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="bg-zinc-900 text-white rounded-2xl w-[90%] max-w-[790px] md:w-[790px] h-auto md:h-[280px] flex flex-col md:flex-row-reverse items-center justify-between p-5 md:p-8 relative shadow-2xl border border-purple-500/30"
                  >
                    <div className="flex flex-col items-center justify-center w-full md:w-[45%] h-full mb-5 md:mb-0">
                      <div className="bg-gradient-to-tr from-purple-600 to-indigo-500 w-full md:w-75 h-40 mt-5 rounded-[13px] flex items-center justify-center shadow-lg overflow-hidden cursor-pointer relative">
                        {!isPlaying ? (
                          <div className="flex flex-col items-center justify-center w-full h-full bg-black/30 backdrop-blur-sm hover:bg-black/50 transition-all" onClick={() => setIsPlaying(true)}>
                            <FaPlay size={40} className="text-white opacity-90" />
                          </div>
                        ) : (
                          <video src="/videos/telegram-demo.mp4" className="w-full h-full object-cover rounded-[13px]" autoPlay controls onEnded={() => setIsPlaying(false)} />
                        )}
                      </div>
                      <span className="text-sm mt-3 text-gray-400">آموزش نحوه فعال سازی</span>
                    </div>

                    <div className="flex flex-col w-full md:w-[60%] h-full py-3 justify-center">
                      <div>
                        <h2 className="hidden md:block text-2xl font-bold mb-4 text-purple-400">اتصال به تلگرام</h2>
                        <div className="flex flex-col-reverse md:flex-row items-stretch w-full md:max-w-sm gap-2">
                          <button
                            onClick={handleConnectTelegram}
                            disabled={!isValidTelegramToken(token) || telegramLoading}
                            className={`rounded-lg text-white px-5 py-2.5 text-sm font-semibold transition cursor-pointer flex justify-center items-center w-full md:w-auto ${
                              isValidTelegramToken(token) ? "bg-purple-600 hover:bg-purple-700 shadow-md shadow-purple-600/30" : "bg-gray-700 cursor-not-allowed opacity-50"
                            }`}
                          >
                            {telegramLoading ? <FaSpinner className="animate-spin" /> : (isTelegramConnected ? "به‌روزرسانی" : "فعال سازی")}
                          </button>
                          <div className="flex-1 relative">
                            <input
                              dir="ltr" type="text" placeholder="توکن خود را وارد کنید" value={token}
                              onChange={(e) => setToken(e.target.value)}
                              className="w-full bg-zinc-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500 text-gray-200 placeholder-gray-500"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-start mt-5">
                        <ul dir="rtl" className="list-disc pr-5 text-xs text-gray-400 leading-6">
                          <li>برای شروع، ربات <code>@BotFather</code> را در تلگرام باز کنید.</li>
                          <li>با دستور <code>/newbot</code> یک ربات جدید بسازید.</li>
                          <li>توکن دریافتی را در بخش بالا وارد و ذخیره کنید.</li>
                          <li>پس از فعال‌سازی، ربات شما آماده دریافت پیام‌ها خواهد بود.</li>
                        </ul>
                      </div>
                    </div>
                    <button onClick={closeModal} className="absolute top-3 left-4 text-gray-400 hover:text-white text-xl cursor-pointer">✕</button>
                  </div>

                ) : selected?.name === "بله" ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="bg-zinc-900 text-white rounded-2xl w-[90%] max-w-[790px] md:w-[790px] h-auto md:h-[280px] flex flex-col md:flex-row-reverse items-center justify-between p-5 md:p-8 relative shadow-2xl border border-purple-500/30"
                  >
                    <div className="flex flex-col items-center justify-center w-full md:w-[45%] h-full mb-5 md:mb-0">
                      <div className="bg-gradient-to-tr from-purple-600 to-indigo-500 w-full md:w-75 h-40 mt-5 rounded-[13px] flex items-center justify-center shadow-lg overflow-hidden cursor-pointer relative">
                        {!isPlaying ? (
                          <div className="flex flex-col items-center justify-center w-full h-full bg-black/30 backdrop-blur-sm hover:bg-black/50 transition-all" onClick={() => setIsPlaying(true)}>
                            <FaPlay size={40} className="text-white opacity-90" />
                          </div>
                        ) : (
                          <video src="/videos/bale-demo.mp4" className="w-full h-full object-cover rounded-[13px]" autoPlay controls onEnded={() => setIsPlaying(false)} />
                        )}
                      </div>
                      <span className="text-sm mt-3 text-gray-400">آموزش نحوه فعال سازی در بله</span>
                    </div>

                    <div className="flex flex-col w-full md:w-[60%] h-full py-3 justify-center">
                      <div>
                        <h2 className="hidden md:block text-2xl font-bold mb-4 text-purple-400">اتصال به بله</h2>
                        <div className="flex flex-col-reverse md:flex-row items-stretch w-full md:max-w-sm gap-2">
                          <button
                            onClick={handleConnectBale}
                            disabled={!isValidBaleToken(baleToken) || baleLoading}
                            className={`rounded-lg text-white px-5 py-2.5 text-sm font-semibold transition cursor-pointer flex justify-center items-center w-full md:w-auto ${
                              isValidBaleToken(baleToken) ? "bg-purple-600 hover:bg-purple-700 shadow-md shadow-purple-600/30" : "bg-gray-700 cursor-not-allowed opacity-50"
                            }`}
                          >
                            {baleLoading ? <FaSpinner className="animate-spin" /> : (isBaleConnected ? "به‌روزرسانی" : "فعال سازی")}
                          </button>
                          <div className="flex-1 relative">
                            <input
                              dir="ltr" type="text" placeholder="توکن خود را وارد کنید" value={baleToken}
                              onChange={(e) => setBaleToken(e.target.value)}
                              className="w-full bg-zinc-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500 text-gray-200 placeholder-gray-500"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-start mt-5">
                        <ul dir="rtl" className="list-disc pr-5 text-xs text-gray-400 leading-6">
                          <li>برای شروع، ربات <code>@BotFather</code> را در پیام‌رسان بله باز کنید.</li>
                          <li>با دستور <code>/newbot</code> یک ربات جدید بسازید.</li>
                          <li>توکن دریافتی را در بخش بالا وارد و ذخیره کنید.</li>
                          <li>پس از فعال‌سازی، ربات شما آماده دریافت پیام‌ها خواهد بود.</li>
                        </ul>
                      </div>
                    </div>
                    <button onClick={closeModal} className="absolute top-3 left-4 text-gray-400 hover:text-white text-xl cursor-pointer">✕</button>
                  </div>

                ) : selected?.name === "وبسایت" ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="bg-zinc-900 text-white rounded-2xl w-[95%] max-w-[920px] md:w-[920px] max-h-[92dvh] overflow-y-auto flex flex-col items-center justify-between p-6 md:p-8 relative shadow-2xl border border-[#c95cff49] gap-4"
                  >
                    <h2 className="text-2xl font-bold mb-1 text-[#C85CFF] text-center w-full">اتصال به وبسایت</h2>
                    <div className="w-full flex flex-col-reverse md:flex-row items-center justify-center gap-6 md:gap-16 mt-2">
                      
                      {/* Widget Live UI Preview Layout */}
                      <div className="w-[300px] bg-white dark:bg-zinc-800 rounded-2xl shadow-2xl border border-purple-500/30 overflow-hidden flex flex-col pointer-events-none transition-all duration-300">
                        <div className="text-white flex items-center justify-between p-3.5 rounded-t-2xl shadow-inner" style={{ backgroundColor: chatColor }}>
                          <h2 className="text-sm font-bold tracking-wide">{chatboxName || "نام چت‌باکس"}</h2>
                          <div className="flex items-center gap-2 text-md opacity-80">
                            <FiMaximize2 /><FiMinus /><FiX />
                          </div>
                        </div>
                        <div className="flex-1 p-4 space-y-3 bg-zinc-50 dark:bg-zinc-700 min-h-[95px]">
                          <div className="flex justify-start">
                            <div className="px-4 py-2.5 rounded-2xl rounded-bl-none text-sm font-medium bg-white dark:bg-zinc-600 text-gray-900 dark:text-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
                              {welcomeMessage || "پیام خوش‌آمدگویی"}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 p-3 border-t border-gray-100 dark:border-zinc-600 bg-white dark:bg-zinc-700">
                          <div className="flex-1 px-3 py-2 text-xs rounded-xl border border-gray-200 dark:border-zinc-500 text-gray-400 bg-gray-50 dark:bg-zinc-600">
                            چیزی بنویسید...
                          </div>
                          <div className="text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm" style={{ backgroundColor: chatColor }}>
                            ارسال
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-center justify-center">
                        <div className="bg-gradient-to-tr from-[#C85CFF] to-[#8c41b1] w-80 h-52 rounded-[13px] flex items-center justify-center shadow-lg overflow-hidden cursor-pointer relative group">
                          {!isPlaying ? (
                            <div className="flex flex-col items-center justify-center w-full h-full rounded-[13px] bg-black/30 backdrop-blur-sm group-hover:bg-black/50 transition-all" onClick={() => setIsPlaying(true)}>
                              <FaPlay size={38} className="text-white opacity-90 group-hover:scale-110 transition-transform" />
                            </div>
                          ) : (
                            <video src="/videos/website-demo.mp4" className="w-full h-full object-cover rounded-[13px]" autoPlay controls onEnded={() => setIsPlaying(false)} />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Domain Field UX Upgrade */}
                    <div className="w-full mt-3 bg-zinc-800/40 border border-gray-800 p-4 rounded-xl">
                      <label className="block text-xs font-semibold text-gray-400 mb-2">
                        دامنه وب‌سایت فعال‌سازی ویجت چت <span className="text-red-400">*</span>
                      </label>
                      <input
                        dir="ltr" type="text" placeholder="example.com (بدون https://)" value={websiteDomain}
                        onChange={(e) => handleDomainChange(e.target.value)}
                        onBlur={(e) => {
                          const clean = sanitizeDomain(e.target.value);
                          if (clean !== e.target.value) setWebsiteDomain(clean);
                        }}
                        className="w-full bg-zinc-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C85CFF] text-gray-200 placeholder-gray-500"
                      />
                      {websiteDomain && !isValidDomain(sanitizeDomain(websiteDomain)) && (
                        <p className="text-xs text-red-400 mt-1.5">فرمت دامنه نادرست است. مثال: example.com</p>
                      )}
                    </div>

                    {/* Customizer Settings Layout */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full mt-2">
                      <div className="bg-zinc-800/50 p-3 rounded-xl border border-gray-800">
                        <label className="block text-xs text-gray-400 mb-1.5">نام ویجت</label>
                        <input
                          type="text" value={chatboxName} onChange={(e) => handleNameChange(e.target.value)}
                          className="w-full bg-zinc-800 text-sm border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-[#C85CFF] outline-none"
                        />
                      </div>
                      <div className="bg-zinc-800/50 p-3 rounded-xl border border-gray-800">
                        <label className="block text-xs text-gray-400 mb-1.5">متن خوش‌آمدگویی</label>
                        <input
                          type="text" value={welcomeMessage} onChange={(e) => handleWelcomeChange(e.target.value)}
                          className="w-full bg-zinc-800 text-sm border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-[#C85CFF] outline-none"
                        />
                      </div>
                      <div className="bg-zinc-800/50 p-3 rounded-xl border border-gray-800 flex flex-col justify-between">
                        <label className="block text-xs text-gray-400 mb-1">رنگ تم برند</label>
                        <div className="flex items-center gap-3">
                          <input
                            type="color" value={chatColor} onChange={(e) => handleColorChange(e.target.value)}
                            className="w-8 h-8 cursor-pointer bg-transparent border-none rounded"
                          />
                          <span className="text-xs font-mono text-gray-300">{chatColor}</span>
                        </div>
                      </div>
                      <div className="bg-zinc-800/50 p-3 rounded-xl border border-gray-800">
                        <label className="block text-xs text-gray-400 mb-2">انتخاب لوگو</label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button" onClick={() => { setDefaultLogo(true); setIsSettingsSaved(false); }}
                            className={`flex-1 text-xs py-1.5 rounded-lg border transition-all ${defaultLogo ? "bg-[#C85CFF] border-[#C85CFF] text-white font-bold" : "bg-zinc-800 border-gray-700 text-gray-400"}`}
                          >
                            پیش‌فرض
                          </button>
                          <button
                            type="button" onClick={() => { setDefaultLogo(false); setIsSettingsSaved(false); }}
                            className={`flex-1 text-xs py-1.5 rounded-lg border transition-all ${!defaultLogo ? "bg-[#C85CFF] border-[#C85CFF] text-white font-bold" : "bg-zinc-800 border-gray-700 text-gray-400"}`}
                          >
                            سفارشی
                          </button>
                        </div>
                      </div>
                    </div>

                    {!defaultLogo && (
                      <div className="w-full flex flex-col md:flex-row gap-3 items-center bg-zinc-800/30 p-3 rounded-xl border border-gray-800 border-dashed">
                        <label className="flex flex-col items-center justify-center w-full md:w-1/2 h-20 border border-dashed border-[#C85CFF]/60 rounded-xl cursor-pointer bg-zinc-800/60 hover:bg-zinc-800 transition">
                          <span className="text-xs text-[#C85CFF] font-medium">+ آپلود فایل لوگو جدید</span>
                          <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                        </label>
                        {logoPreview && (
                          <div className="flex items-center justify-between p-3 bg-zinc-800 rounded-xl flex-1 w-full border border-gray-700 shadow-inner">
                            <div className="flex items-center gap-2.5">
                              <img src={logoPreview} alt="" className="w-9 h-9 object-cover rounded-lg ring-1 ring-white/10" />
                              <span className="text-xs text-gray-300 font-medium">لوگو برای نمایش آماده است</span>
                            </div>
                            <button onClick={removeCustomLogo} className="text-red-400 hover:text-red-300 text-xs font-bold transition">حذف</button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex justify-between items-center w-full mt-1 px-1">
                      <button onClick={resetToDefault} className="text-xs text-[#C85CFF] hover:underline transition bg-transparent border-none p-0">
                        بازگشت تم به حالت پیش‌فرض
                      </button>
                    </div>

                    <div className="w-full mt-3">
                      <div className="flex flex-col md:flex-row items-stretch gap-2">
                        <button
                          onClick={copyScriptCode}
                          disabled={!isSettingsSaved || !savedWidgetId}
                          className={`rounded-xl text-white px-4 py-3 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md min-w-[150px] ${
                            isSettingsSaved && savedWidgetId
                              ? isCopied ? "bg-emerald-600 shadow-emerald-600/20" : "bg-purple-600 hover:bg-purple-700 shadow-purple-600/20"
                              : "bg-gray-700 cursor-not-allowed opacity-50"
                          }`}
                        >
                          {isCopied ? <FaCheck size={12} /> : <FaCopy size={12} />}
                          {isCopied ? "کپی شد!" : "کپی اسکریپت"}
                        </button>
                        <div className="flex-1 bg-zinc-950/80 border border-gray-800 rounded-xl px-4 py-3 overflow-y-auto h-20 text-xs font-mono text-left tracking-wide scrollbar-thin shadow-inner select-all">
                          <pre className={`whitespace-pre-wrap break-all ${isSettingsSaved ? "text-emerald-400" : "text-gray-500"}`}>
                            {scriptPreview}
                          </pre>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-center w-full">
                      <button
                        onClick={sendSupportTicketRequest}
                        disabled={supportLoading}
                        className="bg-transparent border-none text-xs text-blue-400 hover:text-blue-300 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {supportLoading && <FaSpinner className="animate-spin" />}
                        درخواست راهنمایی و ثبت تیکت فنی به پشتیبانی هوتی‌بات
                      </button>
                    </div>

                    <div className="flex justify-center w-full mt-2">
                      <button
                        onClick={handleConnectWebsite}
                        disabled={websiteLoading || !websiteDomain.trim() || !isValidDomain(sanitizeDomain(websiteDomain))}
                        className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 rounded-xl w-full text-white py-3 text-sm font-bold tracking-wide transition shadow-lg shadow-purple-600/20 cursor-pointer flex justify-center items-center disabled:opacity-40"
                      >
                        {websiteLoading ? <FaSpinner className="animate-spin" /> : (isWebsiteConnected ? "به‌روزرسانی و ذخیره نهایی تنظیمات" : "ذخیره و فعال‌سازی ویجت وب‌سایت")}
                      </button>
                    </div>
                    <button onClick={closeModal} className="absolute top-3 left-4 text-gray-400 hover:text-white text-xl cursor-pointer">✕</button>
                  </div>

                ) : (
                  <div onClick={(e) => e.stopPropagation()} className="bg-zinc-800 text-white p-6 rounded-2xl w-11/12 max-w-96 shadow-2xl relative animate-fadeIn md:w-96">
                    <button onClick={closeModal} className="absolute top-2 right-3 text-gray-400 hover:text-white text-xl">✕</button>
                    <h2 className="text-2xl font-bold mb-2">{selected?.name}</h2>
                    <p className="text-gray-400 mb-4">شما روی کارت {selected?.name} کلیک کردید</p>
                    <button onClick={closeModal} className="w-full py-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl hover:opacity-90 transition">بستن</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}