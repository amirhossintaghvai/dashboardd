// src/components/ChatBox.tsx
"use client";
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaExpandAlt,
  FaRegWindowMinimize,
  FaMicrophone,
  FaStop,
  FaPaperclip,
  FaPaperPlane,
  FaTimes,
} from "react-icons/fa";
import { IoMdClose as CloseIcon } from "react-icons/io";
import { MdFullscreenExit } from "react-icons/md";
import { useSidebar } from "../context/SidebarContext";

const getCurrentTime = () => new Date().toLocaleTimeString("fa-IR", {
  hour: "2-digit",
  minute: "2-digit",
});

interface ButtonFloatProps {
  icon?: React.ReactNode;
}

interface MessageItem {
  text: string;
  sender: "user" | "bot";
  time: string;
  type?: "text" | "image" | "voice";
  fileUrl?: string;
}

const ChatBox: React.FC<ButtonFloatProps> = ({ icon }) => {
  const [openChat, setOpenChat] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [hasOpenedOnce, setHasOpenedOnce] = useState(false);

  const { isSidebarOpen } = useSidebar();

  const [messages, setMessages] = useState<MessageItem[]>([
    { text: "سلام چطور می‌تونم بهتون کمک کنم؟", sender: "bot", time: getCurrentTime(), type: "text" },
  ]);

  const [inputValue, setInputValue] = useState("");
  const [isFullScreen, setIsFullScreen] = useState(false);

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);

  const [selectedFile, setSelectedFile] = useState<Blob | null>(null);
  const [fileType, setFileType] = useState<"image" | "voice" | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  const chatVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    visible: {
      opacity: 1, scale: 1, y: 0,
      transition: { type: "spring" as const, stiffness: 320, damping: 28 },
    },
    exit: { opacity: 0, scale: 0.94, y: 15, transition: { duration: 0.15, ease: "easeIn" as const } },
  };

  const buttonVariants = {
    tap: { scale: 0.9 },
    hover: { scale: 1.08 },
  };

  useEffect(() => {
    if (openChat && !conversationId) {
      setConversationId("conv-" + Math.random().toString(36).substring(2, 11));
      
      // FIXED: استخراج دقیق و واقعی آیدی کاربر از توکن احراز هویت دشبورد
      let realUserId = null;
      try {
        const token = localStorage.getItem("authToken");
        if (token) {
          const payloadBase64 = token.split('.')[1];
          // استفاده از متد استاندارد برای رمزگشایی بدون تداخل کاراکترها
          const decodedJson = decodeURIComponent(atob(payloadBase64).split('').map(function(c) {
              return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(''));
          const payload = JSON.parse(decodedJson);
          realUserId = payload.id || payload.userId || null;
        }
      } catch (err) {
        console.error("Token extraction failed", err);
      }
      
      setUserId(realUserId || "user-" + Math.random().toString(36).substring(2, 11));
    }
  }, [openChat, conversationId]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (chatRef.current && !chatRef.current.contains(event.target as Node)) {
        handleClose();
      }
    }
    if (openChat) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openChat]);

  useEffect(() => {
    function handleEsc(event: KeyboardEvent) {
      if (event.key === "Escape" && openChat) handleClose();
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [openChat]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isBotTyping, isUploading, previewUrl]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 96) + "px";
  }, [inputValue]);

  const handleOpen = () => { setHasOpenedOnce(true); setOpenChat(true); };
  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => { setOpenChat(false); setIsClosing(false); }, 200);
  };
  const handleExpand = () => setIsFullScreen((prev) => !prev);

  const uploadFileToBackend = async (file: Blob, fileName: string): Promise<string> => {
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file, fileName);
    try {
      const response = await fetch("https://dashboard.hootibot.ir/back/api/chat/upload", {
        method: "POST",
        headers: { "Authorization": `Bearer ${localStorage.getItem("authToken") || ""}` },
        body: formData,
      });
      if (!response.ok) throw new Error("خطا در آپلود فایل");
      const result = await response.json();
      return result.fileUrl;
    } finally {
      setIsUploading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/mpeg" });
        stream.getTracks().forEach((t) => t.stop());
        setSelectedFile(audioBlob);
        setFileType("voice");
        setPreviewUrl(URL.createObjectURL(audioBlob));
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch { alert("دسترسی به میکروفون داده نشد."); }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) { mediaRecorderRef.current.stop(); setIsRecording(false); }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { alert("لطفاً فقط فایل تصویری انتخاب کنید."); return; }
    setSelectedFile(file);
    setFileType("image");
    setPreviewUrl(URL.createObjectURL(file));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const clearSelectedFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setFileType(null);
    setPreviewUrl(null);
  };

  const handleSend = async () => {
    const text = inputValue.trim();
    if (!text && !selectedFile) return;
    setInputValue("");
    let remoteUrl = undefined;
    const currentFileType = fileType;
    const currentFileBlob = selectedFile;
    clearSelectedFile();
    if (currentFileBlob) {
      try {
        const fileName = currentFileType === "voice" ? `voice-${Date.now()}.mp3` : `image-${Date.now()}.png`;
        remoteUrl = await uploadFileToBackend(currentFileBlob, fileName);
      } catch (err) {
        console.error("File upload failed:", err);
        return;
      }
    }
    await handleSendPipeline(text, currentFileType || "text", remoteUrl);
  };

  const handleSendPipeline = async (messageText: string, msgType: "text" | "image" | "voice", remoteFileUrl?: string) => {
    const time = getCurrentTime();

    setMessages((prev) => [
      ...prev,
      { text: messageText, sender: "user", time, type: msgType, fileUrl: remoteFileUrl },
    ]);

    const payload = {
      event_type: "message_sent",
      message_id: "msg-" + Date.now() + Math.random(),
      conversation_id: conversationId || "default-conv-id",
      user_id: userId || "default-user-id",
      type: msgType,
      text: messageText || (remoteFileUrl ? "فایل ارسالی" : ""),
      file_url: remoteFileUrl || null
    };

    setIsBotTyping(true);

    try {
      const response = await fetch("https://app.hootibot.ir/api/chatbox", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("authToken") || ""}`
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`Gateway status: ${response.status}`);

      const botResponse = await response.json();
      
      // FIXED: متد نجات‌دهنده (Fallback) با جراحی RegEx برای عبور از باگ‌های کوتیشن در JSON های تولیدی n8n
      const extractHootiText = (data: any): string => {
        if (!data) return "";
        
        if (typeof data === "string") {
          const trimmed = data.trim();
          if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
            try {
              const parsed = JSON.parse(trimmed);
              if (parsed && typeof parsed === "object") {
                return extractHootiText(parsed.hooti || parsed.text || parsed.message || parsed);
              }
            } catch (e) {
              // 🚨 نقطه طلایی: اگر هوش مصنوعی در n8n کوتیشن فرار نکرده (مثل "TEST") داده بود و پارسر ترکید، با RegEx جراحیش میکنیم
              const fallbackMatch = trimmed.match(/"(?:hooti|text|message)"\s*:\s*"([\s\S]*?)"\s*(?:\n\s*\}|\r\n\s*\}|,\s*"\w+"\s*:)/);
              if (fallbackMatch && fallbackMatch[1]) {
                let extracted = fallbackMatch[1];
                return extracted.replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\r/g, '\r').trim();
              }
            }
          }
          return trimmed;
        }

        if (Array.isArray(data)) return extractHootiText(data[0]);

        if (typeof data === "object") {
          const target = data.data || data;
          
          if (target.hooti) return extractHootiText(target.hooti);
          if (target.text) return extractHootiText(target.text);
          if (target.message) return extractHootiText(target.message);
          if (target.response) return extractHootiText(target.response);

          for (const key of Object.keys(target)) {
            const val = target[key];
            if (typeof val === "string" && val.length > 3 && !val.includes("message_sent")) {
              return extractHootiText(val);
            }
          }
        }
        return "";
      };

      const cleanText = extractHootiText(botResponse);

      setMessages((prev) => [
        ...prev,
        { text: cleanText || "پاسخی دریافت نشد. لطفا دوباره تلاش کنید.", sender: "bot", time: getCurrentTime(), type: "text" }
      ]);
    } catch (error) {
      console.error("Outbound communication failure:", error);
      setMessages((prev) => [
        ...prev,
        {
          text: "متأسفانه در اتصال به شبکه مشکلی پیش آمده است. لطفاً وضعیت اینترنت خود را بررسی کنید.",
          sender: "bot",
          time: getCurrentTime(),
          type: "text"
        },
      ]);
    } finally {
      setIsBotTyping(false);
    }
  };

  const dynamicRightClass = isSidebarOpen ? "md:right-[276px] right-5" : "md:right-[100px] right-5";
  const canSend = (inputValue.trim().length > 0 || selectedFile !== null) && !isRecording;

  return (
    <div dir="rtl" className={`fixed bottom-10 z-60 flex flex-col items-end transition-all duration-300 ${dynamicRightClass}`}>
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />

      <AnimatePresence>
        {openChat && !isClosing && (
          <motion.div
            ref={chatRef}
            variants={chatVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-label="چت پشتیبانی"
            className={`flex flex-col justify-between overflow-hidden bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl ring-1 ring-black/5 dark:ring-white/10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] absolute bottom-20 right-0 origin-bottom-right ${
              isFullScreen
                ? "h-[calc(100vh-80px)] w-[calc(100vw-40px)] fixed top-5 left-5 right-5 bottom-24 rounded-3xl z-70"
                : "w-95 h-120 rounded-3xl"
            }`}
          >
            {/* ── HEADER ── */}
            <div className="relative flex items-center justify-between bg-gradient-to-l from-accent to-purple-700 py-4 px-4 shrink-0 rounded-t-3xl">
              <div className="flex items-center gap-2.5">
                <div className="relative shrink-0 size-9 rounded-full bg-white/15 ring-1 ring-white/30 flex items-center justify-center">
                  <img src="/chatbox.png" alt="" className="size-5" />
                  <span className="absolute -bottom-0.5 -left-0.5 size-2.5 rounded-full bg-emerald-400 ring-2 ring-purple-700" />
                </div>
                <h2 className="text-sm font-bold text-white leading-tight">چت با هوش مصنوعی</h2>
              </div>
              <div className="flex items-center gap-1.5">
                {[
                  { onClick: handleExpand, icon: isFullScreen ? <MdFullscreenExit size={14} className="text-white" /> : <FaExpandAlt size={12} className="text-white" /> },
                  { onClick: handleClose, icon: <FaRegWindowMinimize size={12} className="text-white" /> },
                  { onClick: handleClose, icon: <CloseIcon size={16} className="text-white" /> },
                ].map((btn, i) => (
                  <motion.button
                    key={i}
                    whileTap={{ scale: 0.85 }}
                    whileHover={{ scale: 1.05 }}
                    onClick={btn.onClick}
                    className="bg-white/15 hover:bg-white/25 focus:outline-none rounded-full p-2 cursor-pointer transition-colors"
                  >
                    {btn.icon}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* ── MESSAGES PORT ── */}
            <div
              dir="ltr"
              className="flex flex-col flex-1 overflow-y-auto px-4 py-4 gap-3 bg-gradient-to-b from-purple-50/40 via-transparent to-transparent dark:from-gray-900/40"
              style={{ scrollbarWidth: "thin" }}
            >
              {messages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.25 }}
                  className={`flex w-full gap-2.5 items-end ${
                    msg.sender === "user" ? "flex-row justify-end" : "flex-row justify-start"
                  }`}
                >
                  {msg.sender === "bot" && (
                    <div className="shrink-0 flex items-center justify-center size-8 rounded-full bg-purple-100 p-1 text-accent shadow-sm dark:bg-gray-600">
                      <img src="/chatbox.png" alt="ربات" className="size-5" />
                    </div>
                  )}

                  <motion.div
                    whileHover={{ scale: 1.005 }}
                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-[0_2px_14px_rgba(0,0,0,0.04)] ${
                      msg.sender === "user"
                        ? "bg-gradient-to-br from-accent to-purple-700 text-white rounded-br-none"
                        : "bg-white border border-purple-100 text-gray-800 dark:bg-gray-700 dark:border-gray-600 dark:text-amber-50 rounded-bl-none"
                    }`}
                  >
                    {msg.type === "image" && msg.fileUrl && (
                      <img src={msg.fileUrl} alt="تصویر ارسالی" className="max-w-full h-auto rounded-xl shadow-sm mb-1.5 border border-white/20" />
                    )}
                    {msg.type === "voice" && msg.fileUrl && (
                      <audio src={msg.fileUrl} controls className="max-w-full h-8 mb-1.5" />
                    )}
                    {msg.text && (
                      <p dir="rtl" className="text-sm leading-6 font-medium break-words text-right whitespace-pre-wrap">{msg.text}</p>
                    )}
                    <span
                      className={`text-[9px] block pt-1 mt-0.5 ${
                        msg.sender === "user" ? "text-purple-100/80 text-left" : "text-gray-400 text-right"
                      }`}
                    >
                      {msg.time}
                    </span>
                  </motion.div>
                </motion.div>
              ))}

              {isBotTyping && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-row justify-start items-end gap-2 py-1 w-full">
                  <div className="shrink-0 flex items-center justify-center size-8 rounded-full bg-purple-100 p-1 text-accent shadow-sm dark:bg-gray-600">
                    <img src="/chatbox.png" alt="" className="size-5" />
                  </div>
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-none bg-white border border-purple-100 dark:bg-gray-700 dark:border-gray-600 px-4 py-3 shadow-sm">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="size-1.5 rounded-full bg-gray-400 dark:bg-gray-300"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {isUploading && (
                <div dir="rtl" className="px-2 py-1 text-[11px] text-gray-400 italic flex items-center gap-1.5 justify-end w-full">
                  <span className="inline-block size-1.5 rounded-full bg-accent animate-ping" />
                  در حال آپلود و پردازش فایل...
                </div>
              )}

              <div ref={endOfMessagesRef} />
            </div>

            {/* ── INPUT ── */}
            <div className="flex flex-col border-t border-black/5 dark:border-white/10 shrink-0 pt-2 pb-1 bg-white/70 dark:bg-gray-900/70">
              <AnimatePresence>
                {previewUrl && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                    className="mx-3 mb-2 p-2 rounded-2xl bg-purple-50 dark:bg-gray-800 border border-purple-100 dark:border-gray-700 flex items-center justify-between gap-3 shadow-sm"
                  >
                    <div className="flex items-center gap-2 overflow-hidden flex-1">
                      {fileType === "image" ? (
                        <img src={previewUrl} alt="پیش‌نمایش" className="size-12 rounded-xl object-cover border shrink-0" />
                      ) : (
                        <div className="p-2 bg-accent/10 text-accent rounded-xl shrink-0"><FaMicrophone size={16} /></div>
                      )}
                      <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {fileType === "image" ? "یک تصویر آماده ارسال" : "یک پیام صوتی آماده ارسال"}
                      </span>
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.9 }} onClick={clearSelectedFile}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded-full bg-white dark:bg-gray-700 shadow-sm transition-colors cursor-pointer"
                    >
                      <FaTimes size={12} />
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-end gap-2 px-3">
                <div className="flex items-center gap-1.5 pb-1.5">
                  <motion.button
                    whileTap={{ scale: 0.9 }} whileHover={{ scale: 1.06 }}
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2.5 bg-purple-50 text-accent dark:bg-gray-700 dark:text-purple-200 rounded-full hover:bg-purple-100 dark:hover:bg-gray-600 focus:outline-none transition-colors cursor-pointer"
                  >
                    <FaPaperclip size={13} />
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.9 }} whileHover={{ scale: 1.06 }}
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`p-2.5 rounded-full text-white transition-colors cursor-pointer focus:outline-none ${
                      isRecording ? "bg-red-500 hover:bg-red-600 animate-pulse" : "bg-gradient-to-br from-accent to-purple-700 hover:brightness-110"
                    }`}
                  >
                    {isRecording ? <FaStop size={11} /> : <FaMicrophone size={12} />}
                  </motion.button>
                </div>

                <div className="flex-1 flex items-end rounded-2xl bg-gray-100/80 dark:bg-gray-800 focus-within:ring-2 focus-within:ring-accent/40 transition-shadow px-3.5 py-2 mb-1">
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    dir="rtl"
                    placeholder={isRecording ? "در حال ضبط صدا..." : "چیزی بنویسید..."}
                    value={inputValue}
                    disabled={isRecording}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSend())}
                    className="w-full resize-none outline-none text-sm bg-transparent dark:text-amber-50 leading-6 disabled:opacity-50 max-h-24 text-right"
                  />
                </div>

                <motion.button
                  whileTap={canSend ? { scale: 0.9 } : {}}
                  whileHover={canSend ? { scale: 1.06 } : {}}
                  onClick={handleSend}
                  disabled={!canSend}
                  className={`mb-1 shrink-0 flex items-center justify-center size-10 rounded-full text-white shadow-sm transition-all focus:outline-none ${
                    canSend ? "bg-gradient-to-br from-accent to-purple-700 hover:brightness-110 cursor-pointer" : "bg-gray-300 dark:bg-gray-700 cursor-not-allowed opacity-60"
                  }`}
                >
                  <FaPaperPlane size={14} className="-translate-x-[1px]" />
                </motion.button>
              </div>

              <div className="w-full text-center pt-1.5 pb-1.5">
                <span className="text-[10px] text-gray-400 dark:text-gray-500 tracking-wide font-sans">
                  Powered by{" "}
                  <a href="https://hootibot.ir" target="_blank" rel="noopener noreferrer" className="text-accent dark:text-[#C85CFF] font-semibold hover:underline">
                    HootiBot
                  </a>
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── FLOATING BUTTON ── */}
      <div className="relative size-14">
        <motion.button
          variants={buttonVariants}
          whileHover="hover"
          whileTap="tap"
          onClick={() => (openChat ? handleClose() : handleOpen())}
          className="absolute inset-0 size-14 outline-none cursor-pointer bg-gradient-to-br from-accent to-purple-700 hover:brightness-110 shadow-2xl shadow-purple-700/30 border border-white/20 text-white rounded-full flex items-center justify-center transition-all focus:outline-none"
        >
          {!openChat && !hasOpenedOnce && (
            <span className="absolute inset-0 rounded-full bg-accent/60 animate-ping" />
          )}
          {openChat ? (
            <motion.div initial={{ rotate: 0 }} animate={{ rotate: 180 }} transition={{ duration: 0.3 }}>
              <CloseIcon size={25} />
            </motion.div>
          ) : icon ? (
            icon
          ) : (
            <motion.div whileHover={{ rotate: 15 }} transition={{ type: "spring", stiffness: 300 }} className="size-full flex justify-center items-center">
              <img src="/chatbox.png" alt="چت باکس" className="size-8" />
            </motion.div>
          )}
        </motion.button>
      </div>
    </div>
  );
};

export default ChatBox;