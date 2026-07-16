// src/pages/DatabaseSetup.tsx

import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { 
  FaDatabase, 
  FaUpload, 
  FaKeyboard, 
  FaPlus, 
  FaTrash, 
  FaSpinner, 
  FaCloudDownloadAlt, 
  FaInfoCircle, 
  FaFileCsv, 
  FaFileExcel, 
  FaTimes,
  FaGlobe,
  FaLink,
  FaCheckCircle,
  FaRobot
} from "react-icons/fa";
import { SiWoocommerce, SiShopify } from "react-icons/si";
import toast, { Toaster } from "react-hot-toast";
import apiClient from "../api/apiClient";
import { useUser } from "../context/UserContext";

interface IntelDataPair {
  id?: number; 
  question: string;
  answer: string;
}

export default function DatabaseSetup() {
  const { user } = useUser();
  const [currentTab, setCurrentTab] = useState<"qa_base" | "inventory">("qa_base");
  const [inputMethod, setInputMethod] = useState<"file_feed" | "manual_entry" | "ai_extract">("file_feed");
  const [processingState, setProcessingState] = useState(false);
  const [fetchingState, setFetchingState] = useState(false); 

  // File stream management states
  const [qaDocument, setQaDocument] = useState<File | null>(null);
  const [catalogDocument, setCatalogDocument] = useState<File | null>(null);

  // Manual QA grid matrices
  const [inlineGridRows, setInlineGridRows] = useState<IntelDataPair[]>([{ question: "", answer: "" }]);

  // منبع دریافت اطلاعات محصولات: آپلود فایل، اتصال مستقیم به وب‌سایت، ووکامرس یا شاپی‌فای
  const [productSourceMethod, setProductSourceMethod] = useState<"file_feed" | "website_sync" | "woocommerce" | "shopify">("file_feed");

  // اتصال مستقیم محصولات از وب‌سایت
  const [productWebsiteDomain, setProductWebsiteDomain] = useState("");

  // اتصال به ووکامرس
  const [wooSiteUrl, setWooSiteUrl] = useState("");
  const [wooConsumerKey, setWooConsumerKey] = useState("");
  const [wooConsumerSecret, setWooConsumerSecret] = useState("");

  // اتصال به شاپی‌فای
  const [shopifyDomain, setShopifyDomain] = useState("");
  const [shopifyAccessToken, setShopifyAccessToken] = useState("");

  // استخراج خودکار سؤالات متداول با AI از روی دامنه/ساب‌دامنه‌های کسب‌وکار
  const [aiExtractDomains, setAiExtractDomains] = useState<string[]>([""]);

  const addAiDomainRow = () => setAiExtractDomains([...aiExtractDomains, ""]);

  const removeAiDomainRow = (index: number) => {
    if (aiExtractDomains.length === 1) {
      setAiExtractDomains([""]);
      return;
    }
    setAiExtractDomains(aiExtractDomains.filter((_, i) => i !== index));
  };

  const updateAiDomainRow = (index: number, value: string) => {
    const buffer = [...aiExtractDomains];
    buffer[index] = value;
    setAiExtractDomains(buffer);
  };

  const sanitizeSiteDomain = (raw: string): string => {
    return raw.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/+$/, "");
  };

  const isValidSiteDomain = (domain: string): boolean => {
    if (!domain) return false;
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/[^\s]*)?$/i.test(domain);
  };

  useEffect(() => {
    let activeTracker = true;

    if (currentTab === "qa_base" && inputMethod === "manual_entry") {
      const synchronizeStoredQA = async () => {
        setFetchingState(true);
        try {
          const streamResult = await apiClient.get<IntelDataPair[]>("/knowledge-base/faq");
          if (activeTracker) {
            if (Array.isArray(streamResult.data) && streamResult.data.length > 0) {
              setInlineGridRows(streamResult.data);
            } else {
              setInlineGridRows([{ question: "", answer: "" }]);
            }
          }
        } catch (err) {
          console.error("Failed to recover repository matrices:", err);
        } finally {
          if (activeTracker) setFetchingState(false);
        }
      };
      synchronizeStoredQA();
    }

    return () => {
      activeTracker = false;
    };
  }, [currentTab, inputMethod]);

  const onQaFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetFile = e.target.files?.[0];
    if (targetFile) {
      const fileExt = targetFile.name.split(".").pop()?.toLowerCase();
      if (fileExt !== "csv" && fileExt !== "json") {
        toast.error("فقط فایل‌های با فرمت CSV و JSON مجاز هستند.");
        return;
      }
      setQaDocument(targetFile);
    }
  };

  const onCatalogFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetFile = e.target.files?.[0];
    if (targetFile) {
      const fileExt = targetFile.name.split(".").pop()?.toLowerCase();
      const validExtensions = ["xlsx", "xls", "txt", "csv", "json"];
      if (!validExtensions.includes(fileExt || "")) {
        toast.error("فرمت فایل انتخاب شده برای محصولات مجاز نیست.");
        return;
      }
      setCatalogDocument(targetFile);
    }
  };

  const appendNewGridRow = () => {
    setInlineGridRows([...inlineGridRows, { question: "", answer: "" }]);
  };

  const purgeGridRowIndex = async (targetIndex: number) => {
    const selectedRow = inlineGridRows[targetIndex];
    
    if (inlineGridRows.length === 1 && !selectedRow.id) {
      setInlineGridRows([{ question: "", answer: "" }]);
      return;
    }

    if (selectedRow.id) {
      const payloadAuthorization = window.confirm("آیا از حذف دائمی این پرسش و پاسخ از پایگاه داده مطمئن هستید؟");
      if (!payloadAuthorization) return;

      try {
        await apiClient.delete(`/knowledge-base/faq/${selectedRow.id}`);
        toast.success("ردیف با موفقیت از پایگاه داده حذف شد.");
      } catch (err: any) {
        toast.error("حذف ردیف با خطا مواجه شد.");
        return;
      }
    }

    const filteredRows = inlineGridRows.filter((_, i) => i !== targetIndex);
    if (filteredRows.length === 0) {
      setInlineGridRows([{ question: "", answer: "" }]);
    } else {
      setInlineGridRows(filteredRows);
    }
  };

  const updateRowField = (targetIndex: number, property: "question" | "answer", stringValue: string) => {
    const matrixBuffer = [...inlineGridRows];
    matrixBuffer[targetIndex][property] = stringValue;
    setInlineGridRows(matrixBuffer);
  };

  const triggerSampleTemplateDownload = () => {
    window.open("https://dashboard.hootibot.ir/back/public/samples/products-sample.xlsx", "_blank");
    toast.success("فایل نمونه اکسل محصول در حال دریافت است...");
  };

  const onFormCommitPipeline = async () => {
    setProcessingState(true);
    const transportPayload = new FormData();

    const identitySessionId = user?.id || "anonymous-node";
    const profileTierScope = user?.subscriptionType || "tier_basic";

    transportPayload.append("userId", identitySessionId);
    transportPayload.append("subscription", profileTierScope);

    try {
      if (currentTab === "qa_base") {
        transportPayload.append("type", "faq");
        
        if (inputMethod === "file_feed") {
          if (!qaDocument) {
            toast.error("لطفاً ابتدا فایل سؤالات متداول را انتخاب کنید.");
            setProcessingState(false);
            return;
          }
          transportPayload.append("mode", "upload");
          transportPayload.append("file", qaDocument);
        } else if (inputMethod === "manual_entry") {
          const volatileRows = inlineGridRows.filter(r => !r.id);
          if (volatileRows.length > 0) {
            const hasNullPointers = volatileRows.some(r => !r.question.trim() || !r.answer.trim());
            if (hasNullPointers) {
              toast.error("لطفاً تمام فیلدهای پرسش و پاسخ را پر کنید.");
              setProcessingState(false);
              return;
            }
          }
          
          transportPayload.append("mode", "manual");
          transportPayload.append("data", JSON.stringify(volatileRows));
        } else {
          const cleanDomains = Array.from(
            new Set(
              aiExtractDomains
                .map((d) => sanitizeSiteDomain(d))
                .filter((d) => d.length > 0)
            )
          );

          if (cleanDomains.length === 0) {
            toast.error("لطفاً حداقل یک دامنه یا ساب‌دامنه وارد کنید.");
            setProcessingState(false);
            return;
          }

          const invalidDomain = cleanDomains.find((d) => !isValidSiteDomain(d));
          if (invalidDomain) {
            toast.error(`فرمت دامنه «${invalidDomain}» نادرست است.`);
            setProcessingState(false);
            return;
          }

          transportPayload.append("mode", "ai_extract");
          transportPayload.append("data", JSON.stringify({ domains: cleanDomains }));
        }
      } else {
        transportPayload.append("type", "products");

        if (productSourceMethod === "file_feed") {
          if (!catalogDocument) {
            toast.error("لطفاً فایل اطلاعات محصولات را انتخاب کنید.");
            setProcessingState(false);
            return;
          }
          transportPayload.append("mode", "upload");
          transportPayload.append("file", catalogDocument);

        } else if (productSourceMethod === "website_sync") {
          const cleanDomain = sanitizeSiteDomain(productWebsiteDomain);
          if (!isValidSiteDomain(cleanDomain)) {
            toast.error("لطفاً یک دامنه معتبر برای وب‌سایت وارد کنید.");
            setProcessingState(false);
            return;
          }
          transportPayload.append("mode", "website_sync");
          transportPayload.append("data", JSON.stringify({ domain: cleanDomain }));

        } else if (productSourceMethod === "woocommerce") {
          const cleanDomain = sanitizeSiteDomain(wooSiteUrl);
          if (!isValidSiteDomain(cleanDomain) || !wooConsumerKey.trim() || !wooConsumerSecret.trim()) {
            toast.error("لطفاً آدرس سایت، Consumer Key و Consumer Secret ووکامرس را کامل وارد کنید.");
            setProcessingState(false);
            return;
          }
          transportPayload.append("mode", "woocommerce");
          transportPayload.append("data", JSON.stringify({
            siteUrl: cleanDomain,
            consumerKey: wooConsumerKey.trim(),
            consumerSecret: wooConsumerSecret.trim(),
          }));

        } else if (productSourceMethod === "shopify") {
          const cleanShopDomain = sanitizeSiteDomain(shopifyDomain);
          if (!cleanShopDomain.endsWith(".myshopify.com") || !shopifyAccessToken.trim()) {
            toast.error("لطفاً دامنه معتبر شاپی‌فای (xxxx.myshopify.com) و Access Token را وارد کنید.");
            setProcessingState(false);
            return;
          }
          transportPayload.append("mode", "shopify");
          transportPayload.append("data", JSON.stringify({
            shopDomain: cleanShopDomain,
            accessToken: shopifyAccessToken.trim(),
          }));
        }
      }

      await apiClient.post("/knowledge-base", transportPayload, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      if (currentTab === "qa_base" && inputMethod === "ai_extract") {
        toast.success("سؤالات متداول با موفقیت از روی وب‌سایت شما استخراج شد");
        setAiExtractDomains([""]);
        setInputMethod("manual_entry");
        const structuralRefresh = await apiClient.get<IntelDataPair[]>("/knowledge-base/faq");
        setInlineGridRows(structuralRefresh.data);
      } else {
        toast.success("اطلاعات پایگاه داده با موفقیت ثبت و همگام‌سازی شد");
      }

      setQaDocument(null);
      setCatalogDocument(null);
      
      if (currentTab === "qa_base" && inputMethod === "manual_entry") {
        const structuralRefresh = await apiClient.get<IntelDataPair[]>("/knowledge-base/faq");
        setInlineGridRows(structuralRefresh.data);
      }

    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "خطا در آپلود و ثبت پایگاه داده.");
    } finally {
      setProcessingState(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row-reverse select-none dark:bg-zinc-900 h-screen overflow-hidden">
      <Toaster position="top-center" />
      
      {/* سایدبار کاملاً ثابت می‌ماند و اسکرول نمی‌خورد */}
      <Sidebar />

      {/* بخش محتوا به صورت کاملاً مستقل و ایزوله در لایه وسط اسکرول می‌خورد */}
      <div className="flex flex-col flex-1 h-full overflow-hidden" dir="rtl">
        <Header />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
          <div className="max-w-4xl w-full mx-auto">
            
            <div className="flex items-center gap-3 mb-6 text-[#C85CFF]">
              <FaDatabase size={26} />
              <h2 className="text-2xl md:text-3xl font-extrabold dark:text-amber-50">پیکربندی پایگاه داده ربات</h2>
            </div>

            <div className="flex gap-4 mb-8 border-b border-zinc-200 dark:border-zinc-700 pb-px">
              <button
                onClick={() => setCurrentTab("qa_base")}
                className={`pb-3 text-sm sm:text-base font-bold transition-all relative cursor-pointer ${
                  currentTab === "qa_base" ? "text-[#C85CFF]" : "text-gray-400 hover:text-gray-600 dark:hover:text-zinc-300"
                }`}
              >
                سؤالات متداول
                {currentTab === "qa_base" && <div className="absolute bottom-0 right-0 left-0 h-0.5 bg-[#C85CFF]" />}
              </button>
              <button
                onClick={() => setCurrentTab("inventory")}
                className={`pb-3 text-sm sm:text-base font-bold transition-all relative cursor-pointer ${
                  currentTab === "inventory" ? "text-[#C85CFF]" : "text-gray-400 hover:text-gray-600 dark:hover:text-zinc-300"
                }`}
              >
                اطلاعات محصولات
                {currentTab === "inventory" && <div className="absolute bottom-0 right-0 left-0 h-0.5 bg-[#C85CFF]" />}
              </button>
            </div>

            <div className="bg-white dark:bg-zinc-800 rounded-3xl p-5 md:p-7 shadow-xl border border-zinc-100 dark:border-zinc-700/50">
              {currentTab === "qa_base" ? (
                <div className="space-y-6">
                  <div className="flex flex-wrap gap-2 bg-zinc-100 dark:bg-zinc-900 p-1.5 rounded-xl w-full max-w-2xl">
                    <button
                      onClick={() => setInputMethod("file_feed")}
                      className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                        inputMethod === "file_feed" ? "bg-white dark:bg-zinc-800 text-[#C85CFF] shadow-sm" : "text-gray-500"
                      }`}
                    >
                      <FaUpload size={13} /> آپلود فایل
                    </button>
                    <button
                      onClick={() => setInputMethod("manual_entry")}
                      className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                        inputMethod === "manual_entry" ? "bg-white dark:bg-zinc-800 text-[#C85CFF] shadow-sm" : "text-gray-500"
                      }`}
                    >
                      <FaKeyboard size={13} /> ورود دستی
                    </button>
                    <button
                      onClick={() => setInputMethod("ai_extract")}
                      className={`flex-1 min-w-[150px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                        inputMethod === "ai_extract" ? "bg-white dark:bg-zinc-800 text-[#C85CFF] shadow-sm" : "text-gray-500"
                      }`}
                    >
                      <FaRobot size={13} /> استخراج خودکار با AI
                    </button>
                  </div>

                  {inputMethod === "file_feed" && (
                    <div className="space-y-4">
                      <p className="text-gray-600 dark:text-gray-300 text-xs leading-5 font-medium">
                        توجه: فایل ارسالی باید به صورت ساختاریافته دقیقاً شامل دو ستون با تایتل‌های <span className="font-bold text-[#C85CFF]">question</span> و <span className="font-bold text-[#C85CFF]">answer</span> باشد تا ربات رفتار منظم داشته باشد.
                      </p>
                      
                      {!qaDocument ? (
                        <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-700 hover:border-[#C85CFF]/60 rounded-2xl p-8 text-center bg-zinc-50 dark:bg-zinc-900/50 relative transition-colors group">
                          <input
                            type="file" accept=".csv,.json" onChange={onQaFileSelection}
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          />
                          <FaUpload className="mx-auto text-gray-400 group-hover:text-[#C85CFF] transition-colors mb-3" size={30} />
                          <p className="text-sm font-bold text-gray-700 dark:text-gray-300">فایل خود را اینجا رها کنید یا کلیک کنید</p>
                          <p className="text-xs text-gray-400 mt-1">فرمت‌های مجاز: CSV, JSON</p>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between p-4 bg-purple-500/5 border border-purple-500/20 rounded-2xl shadow-inner">
                          <div className="flex items-center gap-3">
                            <div className="p-3 bg-[#C85CFF]/10 text-[#C85CFF] rounded-xl"><FaFileCsv size={22} /></div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-gray-800 dark:text-gray-200 truncate max-w-[260px] sm:max-w-[400px]">{qaDocument.name}</p>
                              <p className="text-[10px] text-gray-400 font-mono mt-0.5">{(qaDocument.size / 1024).toFixed(1)} KB</p>
                            </div>
                          </div>
                          <button onClick={() => setQaDocument(null)} className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-white dark:hover:bg-zinc-800 shadow-2xs transition-all"><FaTimes size={14} /></button>
                        </div>
                      )}
                    </div>
                  )}

                  {inputMethod === "manual_entry" && (
                    fetchingState ? (
                      <div className="flex justify-center items-center py-12">
                        <FaSpinner className="animate-spin text-[#C85CFF] text-2xl" />
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                        {inlineGridRows.map((item, index) => (
                          <div key={index} className="flex flex-col md:flex-row items-end md:items-center gap-3 p-4 bg-zinc-50 dark:bg-zinc-900/40 rounded-xl border border-zinc-100 dark:border-zinc-700/30">
                            <div className="flex-1 w-full space-y-2">
                              <input
                                disabled={!!item.id} type="text" placeholder="پرسش ..." value={item.question}
                                onChange={(e) => updateRowField(index, "question", e.target.value)}
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200 disabled:opacity-60 font-medium"
                              />
                              <input
                                disabled={!!item.id} type="text" placeholder="پاسخ مربوطه ..." value={item.answer}
                                onChange={(e) => updateRowField(index, "answer", e.target.value)}
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200 disabled:opacity-60 font-medium"
                              />
                            </div>
                            <button
                              onClick={() => purgeGridRowIndex(index)}
                              className="p-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition cursor-pointer shrink-0"
                            >
                              <FaTrash size={15} />
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={appendNewGridRow}
                          className="w-full flex items-center justify-center gap-2 border border-dashed border-[#C85CFF] text-[#C85CFF] hover:bg-[#C85CFF]/5 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer"
                        >
                          <FaPlus size={11} /> افزودن ردیف جدید
                        </button>
                      </div>
                    )
                  )}

                  {inputMethod === "ai_extract" && (
                    <div className="space-y-4">
                      <p className="text-gray-600 dark:text-gray-300 text-xs leading-5 font-medium flex items-center gap-2">
                        <FaRobot className="text-[#C85CFF] shrink-0" /> دامنه اصلی و ساب‌دامنه‌های کسب‌وکارتان را وارد کنید؛ هوش مصنوعی هوتی‌بات صفحات آن‌ها را بررسی و سؤالات متداول واقعی مشتریان (ارسال، مرجوعی، پرداخت، تماس و ...) را استخراج و ذخیره می‌کند.
                      </p>

                      <div className="space-y-3">
                        {aiExtractDomains.map((domainValue, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <div className="flex-1">
                              <input
                                dir="ltr" type="text"
                                placeholder={index === 0 ? "example.com (دامنه اصلی)" : "shop.example.com (ساب‌دامنه)"}
                                value={domainValue}
                                onChange={(e) => updateAiDomainRow(index, e.target.value)}
                                onBlur={(e) => {
                                  const clean = sanitizeSiteDomain(e.target.value);
                                  if (clean !== e.target.value) updateAiDomainRow(index, clean);
                                }}
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200 placeholder-gray-400"
                              />
                              {domainValue && !isValidSiteDomain(sanitizeSiteDomain(domainValue)) && (
                                <p className="text-xs text-red-400 mt-1">فرمت دامنه نادرست است.</p>
                              )}
                            </div>
                            <button
                              onClick={() => removeAiDomainRow(index)}
                              className="p-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition cursor-pointer shrink-0"
                            >
                              <FaTrash size={14} />
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={addAiDomainRow}
                          className="w-full flex items-center justify-center gap-2 border border-dashed border-[#C85CFF] text-[#C85CFF] hover:bg-[#C85CFF]/5 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer"
                        >
                          <FaPlus size={11} /> افزودن ساب‌دامنه دیگر
                        </button>
                      </div>

                      <div className="bg-purple-50/40 dark:bg-purple-950/10 border border-purple-100 dark:border-purple-900/40 p-4 rounded-2xl flex items-start gap-2">
                        <FaInfoCircle className="text-[#C85CFF] mt-0.5 shrink-0" size={13} />
                        <p className="text-xs text-gray-600 dark:text-zinc-400 leading-6 font-medium">
                          مثال: دامنه اصلی <span className="font-mono font-bold text-gray-800 dark:text-gray-200" dir="ltr">yourshop.com</span> و در صورت وجود، ساب‌دامنه‌هایی مثل <span className="font-mono font-bold text-gray-800 dark:text-gray-200" dir="ltr">blog.yourshop.com</span> یا <span className="font-mono font-bold text-gray-800 dark:text-gray-200" dir="ltr">shop.yourshop.com</span> را هم اضافه کنید تا استخراج کامل‌تر انجام شود. این فرآیند ممکن است بسته به حجم سایت چند دقیقه طول بکشد.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">

                  {/* سوییچر منبع دریافت اطلاعات محصولات */}
                  <div className="flex flex-wrap gap-2 bg-zinc-100 dark:bg-zinc-900 p-1.5 rounded-xl w-full">
                    <button
                      onClick={() => setProductSourceMethod("file_feed")}
                      className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                        productSourceMethod === "file_feed" ? "bg-white dark:bg-zinc-800 text-[#C85CFF] shadow-sm" : "text-gray-500"
                      }`}
                    >
                      <FaUpload size={13} /> آپلود فایل
                    </button>
                    <button
                      onClick={() => setProductSourceMethod("website_sync")}
                      className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                        productSourceMethod === "website_sync" ? "bg-white dark:bg-zinc-800 text-[#C85CFF] shadow-sm" : "text-gray-500"
                      }`}
                    >
                      <FaGlobe size={13} /> اتصال از وب‌سایت
                    </button>
                    <button
                      onClick={() => setProductSourceMethod("woocommerce")}
                      className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                        productSourceMethod === "woocommerce" ? "bg-white dark:bg-zinc-800 text-[#C85CFF] shadow-sm" : "text-gray-500"
                      }`}
                    >
                      <SiWoocommerce size={13} /> ووکامرس
                    </button>
                    <button
                      onClick={() => setProductSourceMethod("shopify")}
                      className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                        productSourceMethod === "shopify" ? "bg-white dark:bg-zinc-800 text-[#C85CFF] shadow-sm" : "text-gray-500"
                      }`}
                    >
                      <SiShopify size={13} /> شاپی‌فای
                    </button>
                  </div>

                  {/* ۱. باکس اصلی آپلود فایل محصولات (قرار گرفته در بالاترین قسمت) */}
                  {productSourceMethod === "file_feed" && (
                  <>
                  {!catalogDocument ? (
                    <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-700 hover:border-[#C85CFF]/40 rounded-2xl p-8 text-center bg-zinc-50 dark:bg-zinc-900/50 relative transition-colors group">
                      <input
                        type="file" accept=".xlsx,.xls,.txt,.csv,.json" onChange={onCatalogFileSelection}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <FaUpload className="mx-auto text-gray-400 group-hover:text-[#C85CFF] transition-colors mb-3" size={30} />
                      <p className="text-sm font-bold text-gray-700 dark:text-gray-300">فایل اطلاعات محصولات را انتخاب کنید</p>
                      <p className="text-xs text-gray-400 mt-1">فرمت‌های پشتیبانی شده: XLSX, XLS, TXT, CSV, JSON</p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between p-4 bg-purple-500/5 border border-purple-500/20 rounded-2xl shadow-inner">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl"><FaFileExcel size={22} /></div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-gray-800 dark:text-gray-200 truncate max-w-[260px] sm:max-w-[400px]">{catalogDocument.name}</p>
                          <p className="text-[10px] text-gray-400 font-mono mt-0.5">{(catalogDocument.size / 1024).toFixed(1)} KB</p>
                        </div>
                      </div>
                      <button onClick={() => setCatalogDocument(null)} className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-white dark:hover:bg-zinc-800 shadow-2xs transition-all"><FaTimes size={14} /></button>
                    </div>
                  )}

                  {/* ۲. هدر دانلود نمونه اکسل */}
                  <div className="bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                    <div className="text-right">
                      <h4 className="text-sm font-black text-gray-800 dark:text-amber-50">نمونه فایل اکسل محصول</h4>
                      <p className="text-gray-400 text-xs mt-1 font-bold">نکته: ستونی را حذف نکنید؛ اگر یک ستون را لازم ندارید، آن را خالی بگذارید.</p>
                    </div>
                    <button 
                      onClick={triggerSampleTemplateDownload}
                      className="flex items-center gap-2 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-800 dark:text-white border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-2 text-xs font-black transition shadow-sm cursor-pointer"
                    >
                      <FaCloudDownloadAlt size={15} className="text-[#C85CFF]" />
                      <span>دریافت فایل نمونه</span>
                    </button>
                  </div>

                  {/* ۳. گرید ساختاریافته ۲ ستونه عینا مطابق تصویر الگو */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-50/50 dark:bg-zinc-900/20 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800 text-sm font-mono tracking-wide">
                    <div className="flex justify-between items-center bg-white dark:bg-zinc-800 px-4 py-3 rounded-xl border border-zinc-100 dark:border-zinc-700/80 shadow-xs">
                      <span className="text-[#C85CFF] font-black">identifier</span>
                      <span className="text-gray-400 text-xs font-sans font-bold">← عدد شناسه محصول</span>
                    </div>
                    <div className="flex justify-between items-center bg-white dark:bg-zinc-800 px-4 py-3 rounded-xl border border-zinc-100 dark:border-zinc-700/80 shadow-xs">
                      <span className="text-[#C85CFF] font-black">name</span>
                      <span className="text-gray-400 text-xs font-sans font-bold">← نام محصول</span>
                    </div>
                    <div className="flex justify-between items-center bg-white dark:bg-zinc-800 px-4 py-3 rounded-xl border border-zinc-100 dark:border-zinc-700/80 shadow-xs">
                      <span className="text-[#C85CFF] font-black">description</span>
                      <span className="text-gray-400 text-xs font-sans font-bold">← توضیحات محصول</span>
                    </div>
                    <div className="flex justify-between items-center bg-white dark:bg-zinc-800 px-4 py-3 rounded-xl border border-zinc-100 dark:border-zinc-700/80 shadow-xs">
                      <span className="text-[#C85CFF] font-black">price</span>
                      <span className="text-gray-400 text-xs font-sans font-bold">← قیمت محصول</span>
                    </div>
                    <div className="flex justify-between items-center bg-white dark:bg-zinc-800 px-4 py-3 rounded-xl border border-zinc-100 dark:border-zinc-700/80 shadow-xs">
                      <span className="text-[#C85CFF] font-black">stock</span>
                      <span className="text-gray-400 text-xs font-sans font-bold">← تعداد موجودی</span>
                    </div>
                    <div className="flex justify-between items-center bg-white dark:bg-zinc-800 px-4 py-3 rounded-xl border border-zinc-100 dark:border-zinc-700/80 shadow-xs">
                      <span className="text-[#C85CFF] font-black">permalink</span>
                      <span className="text-gray-400 text-xs font-sans font-bold">← لینک محصول روی سایت (اختیاری)</span>
                    </div>
                  </div>

                  {/* ۴. باکس بنفش نکات آموزشی نام محصول در انتهای ساختار */}
                  <div className="bg-purple-50/40 dark:bg-purple-950/10 border border-purple-100 dark:border-purple-900/40 p-4 rounded-2xl space-y-2 text-right">
                    <h5 className="text-xs font-black text-[#C85CFF] flex items-center gap-1.5 mb-2">
                      <FaInfoCircle /> نکات مهم در انتخاب نام محصول
                    </h5>
                    <ul className="list-disc pr-4 text-xs text-gray-600 dark:text-zinc-400 leading-6 space-y-1 font-medium">
                      <li>نام محصول باید واضح و متناسب با زبان و اصطلاحاتی باشد که مشتری‌ها بیشتر استفاده می‌کنند.</li>
                      <li>بهتر است کلیدواژه‌های مهم و رایج در نام محصول وجود داشته باشد تا چت‌بابت بتواند درخواست‌ها را بهتر تشخیص دهد.</li>
                      <li>اگر محصول ویژگی خاصی دارد، آن را به صورت خلاصه و مفید در نام محصول ذکر کنید.</li>
                      <li><span className="italic text-gray-400 font-bold">مثال:</span> فرض کنید محصول شما یک روتختی با کد ۲۵۲۵ و طرح گل است، اما بیشتر مشتری‌ها هنگام پرسیدن از عبارت «روتختی طرح گل» استفاده می‌کنند. در این صورت بهتر است نام محصول را این‌گونه بنویسید: <span className="font-extrabold text-gray-800 dark:text-gray-200">روتختی طرح گل کد ۲۵۲۵</span></li>
                    </ul>
                  </div>
                  </>
                  )}

                  {/* اتصال مستقیم محصولات از وب‌سایت */}
                  {productSourceMethod === "website_sync" && (
                    <div className="space-y-4">
                      <p className="text-gray-600 dark:text-gray-300 text-xs leading-5 font-medium">
                        با وارد کردن دامنه وب‌سایت فروشگاه، هوتی‌بات به‌صورت خودکار صفحات محصولات سایت شما را بررسی و اطلاعات (نام، قیمت، موجودی و توضیحات) را استخراج و در پایگاه داده ربات ذخیره می‌کند.
                      </p>
                      <div className="bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-700/50 p-4 rounded-2xl">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                          <FaGlobe size={12} className="text-[#C85CFF]" /> دامنه وب‌سایت فروشگاه <span className="text-red-400">*</span>
                        </label>
                        <input
                          dir="ltr" type="text" placeholder="example.com (بدون https://)" value={productWebsiteDomain}
                          onChange={(e) => setProductWebsiteDomain(e.target.value)}
                          onBlur={(e) => {
                            const clean = sanitizeSiteDomain(e.target.value);
                            if (clean !== e.target.value) setProductWebsiteDomain(clean);
                          }}
                          className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200 placeholder-gray-400"
                        />
                        {productWebsiteDomain && !isValidSiteDomain(sanitizeSiteDomain(productWebsiteDomain)) && (
                          <p className="text-xs text-red-400 mt-1.5">فرمت دامنه نادرست است. مثال: example.com</p>
                        )}
                      </div>
                      <div className="bg-purple-50/40 dark:bg-purple-950/10 border border-purple-100 dark:border-purple-900/40 p-4 rounded-2xl flex items-start gap-2">
                        <FaInfoCircle className="text-[#C85CFF] mt-0.5 shrink-0" size={13} />
                        <p className="text-xs text-gray-600 dark:text-zinc-400 leading-6 font-medium">
                          این روش برای فروشگاه‌هایی که پلتفرم اختصاصی یا سفارشی دارند (غیر از ووکامرس/شاپی‌فای) مناسب است. پس از استخراج اولیه می‌توانید اطلاعات را از تب «آپلود فایل» ویرایش کنید.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* اتصال به ووکامرس */}
                  {productSourceMethod === "woocommerce" && (
                    <div className="space-y-4">
                      <p className="text-gray-600 dark:text-gray-300 text-xs leading-5 font-medium flex items-center gap-2">
                        <SiWoocommerce className="text-[#C85CFF]" /> با اتصال به ووکامرس، محصولات فروشگاه شما به‌صورت خودکار و زنده با هوتی‌بات همگام‌سازی می‌شود.
                      </p>
                      <div className="bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-700/50 p-4 rounded-2xl space-y-4">
                        <div>
                          <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                            <FaLink size={11} className="text-[#C85CFF]" /> آدرس سایت وردپرس/ووکامرس <span className="text-red-400">*</span>
                          </label>
                          <input
                            dir="ltr" type="text" placeholder="yourstore.com" value={wooSiteUrl}
                            onChange={(e) => setWooSiteUrl(e.target.value)}
                            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200 placeholder-gray-400"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">Consumer Key <span className="text-red-400">*</span></label>
                            <input
                              dir="ltr" type="text" placeholder="ck_xxxxxxxxxxxxxxxxxxxx" value={wooConsumerKey}
                              onChange={(e) => setWooConsumerKey(e.target.value)}
                              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200 placeholder-gray-400"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">Consumer Secret <span className="text-red-400">*</span></label>
                            <input
                              dir="ltr" type="password" placeholder="cs_xxxxxxxxxxxxxxxxxxxx" value={wooConsumerSecret}
                              onChange={(e) => setWooConsumerSecret(e.target.value)}
                              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200 placeholder-gray-400"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="bg-purple-50/40 dark:bg-purple-950/10 border border-purple-100 dark:border-purple-900/40 p-4 rounded-2xl flex items-start gap-2">
                        <FaInfoCircle className="text-[#C85CFF] mt-0.5 shrink-0" size={13} />
                        <p className="text-xs text-gray-600 dark:text-zinc-400 leading-6 font-medium">
                          برای ساخت Consumer Key و Consumer Secret به پنل مدیریت وردپرس بروید: <span className="font-bold text-gray-800 dark:text-gray-200">ووکامرس ← تنظیمات ← پیشرفته ← REST API</span> و یک کلید جدید با دسترسی «فقط خواندنی» (Read) بسازید.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* اتصال به شاپی‌فای */}
                  {productSourceMethod === "shopify" && (
                    <div className="space-y-4">
                      <p className="text-gray-600 dark:text-gray-300 text-xs leading-5 font-medium flex items-center gap-2">
                        <SiShopify className="text-[#C85CFF]" /> با اتصال به شاپی‌فای، محصولات فروشگاه شما به‌صورت خودکار و زنده با هوتی‌بات همگام‌سازی می‌شود.
                      </p>
                      <div className="bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-700/50 p-4 rounded-2xl space-y-4">
                        <div>
                          <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                            <FaGlobe size={12} className="text-[#C85CFF]" /> دامنه فروشگاه شاپی‌فای <span className="text-red-400">*</span>
                          </label>
                          <input
                            dir="ltr" type="text" placeholder="your-store.myshopify.com" value={shopifyDomain}
                            onChange={(e) => setShopifyDomain(e.target.value)}
                            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200 placeholder-gray-400"
                          />
                          {shopifyDomain && !sanitizeSiteDomain(shopifyDomain).endsWith(".myshopify.com") && (
                            <p className="text-xs text-red-400 mt-1.5">دامنه باید به شکل your-store.myshopify.com باشد.</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">Admin API Access Token <span className="text-red-400">*</span></label>
                          <input
                            dir="ltr" type="password" placeholder="shpat_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" value={shopifyAccessToken}
                            onChange={(e) => setShopifyAccessToken(e.target.value)}
                            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-[#C85CFF] text-gray-800 dark:text-gray-200 placeholder-gray-400"
                          />
                        </div>
                      </div>
                      <div className="bg-purple-50/40 dark:bg-purple-950/10 border border-purple-100 dark:border-purple-900/40 p-4 rounded-2xl flex items-start gap-2">
                        <FaCheckCircle className="text-[#C85CFF] mt-0.5 shrink-0" size={13} />
                        <p className="text-xs text-gray-600 dark:text-zinc-400 leading-6 font-medium">
                          برای ساخت Access Token در پنل شاپی‌فای به مسیر <span className="font-bold text-gray-800 dark:text-gray-200">Settings ← Apps and sales channels ← Develop apps</span> رفته، یک اپ سفارشی بسازید و دسترسی <span className="font-bold text-gray-800 dark:text-gray-200">read_products</span> را برای آن فعال کنید.
                        </p>
                      </div>
                    </div>
                  )}

                </div>
              )}

              <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-zinc-700 flex justify-end">
                <button
                  onClick={onFormCommitPipeline} disabled={processingState}
                  className="bg-[#C85CFF] hover:bg-[#b953eb] text-white px-8 py-2.5 rounded-xl text-base font-bold flex items-center gap-2 transition cursor-pointer shadow-md disabled:opacity-50"
                >
                  {processingState ? (
                    <>
                      <FaSpinner className="animate-spin" />
                      {currentTab === "qa_base" && inputMethod === "ai_extract" ? "در حال استخراج با هوش مصنوعی..." : "در حال ذخیره..."}
                    </>
                  ) : currentTab === "qa_base" && inputMethod === "ai_extract" ? (
                    "شروع استخراج خودکار"
                  ) : (
                    "ذخیره و ثبت پایگاه داده"
                  )}
                </button>
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}