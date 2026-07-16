// src/pages/Tickets.tsx
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { useState, useEffect, useMemo, useRef } from "react";
import { 
  FaClock, 
  FaEnvelope, 
  FaPlus, 
  FaSpinner, 
  FaPaperPlane, 
  FaPaperclip, 
  FaTrashAlt, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaChevronDown
} from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";
import apiClient from "../api/apiClient";

type TicketStatus = "open" | "answered" | "closed";
type PriorityType = "high" | "medium" | "low";

interface Message {
  id: string;
  content: string;
  createdAt: string;
  sender: {
    role: 'user' | 'admin';
    fullName?: string;
  };
}

type Ticket = {
  id: string;
  subject: string;
  message: string;
  status: TicketStatus;
  priority?: PriorityType;
  createdAt: string;
  updatedAt: string;
  answerCount: number;
  messages?: Message[];
};

export default function Tickets() {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("پشتیبانی");
  const [priority, setPriority] = useState<PriorityType>("medium");
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TicketStatus>("all");

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // چت و پاسخ
  const [isTicketDetailActive, setIsTicketDetailActive] = useState(false);
  const [isTicketFormActive, setIsFormActive] = useState(false);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);

  // سیستم مدیریت فایل ضمیمه لوکس
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // مدیریت دراپ‌دان اولویت لوکس
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<Ticket[]>("/tickets");
      setTickets(response.data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (err) {
      console.error("Error fetching tickets:", err);
      toast.error("خطا در دریافت تیکت‌ها.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesSearch =
        ticket.subject.includes(searchTerm) ||
        ticket.message.includes(searchTerm);
      const matchesStatus =
        statusFilter === "all" || ticket.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [tickets, searchTerm, statusFilter]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const allowedExtensions = ["jpg", "jpeg", "png", "gif", "bmp", "pdf", "txt", "doc", "docx"];
      const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";

      if (!allowedExtensions.includes(fileExtension)) {
        toast.error("فرمت فایل انتخاب شده مجاز نیست. (فقط تصاویر، PDF و اسناد متنی)");
        return;
      }

      const maxSizeInBytes = 5 * 1024 * 1024; // 5 MB
      if (file.size > maxSizeInBytes) {
        toast.error("حجم فایل نمی‌تواند بیشتر از ۵ مگابایت باشد.");
        return;
      }

      setSelectedFile(file);
      toast.success(`فایل ${file.name} با موفقیت پیوست شد.`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!title.trim() || !message.trim()) {
      toast.error("لطفاً عنوان و متن تیکت را پر کنید.");
      return;
    }
    
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("subject", title.trim());
      formData.append("message", message.trim());
      formData.append("department", department);
      formData.append("priority", priority);
      if (selectedFile) {
        formData.append("file", selectedFile);
      }

      const response = await apiClient.post<Ticket>("/tickets", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      setTickets([response.data, ...tickets]);
      toast.success("تیکت شما با موفقیت ارسال شد!");

      setIsFormActive(false);
      setTitle("");
      setDepartment("پشتیبانی");
      setPriority("medium");
      setMessage("");
      setSelectedFile(null);
    } catch (err) {
      console.error("Error creating ticket:", err);
      toast.error("خطا در ارسال تیکت.");
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleOpenTicket = async (ticket: Ticket) => {
    setActiveTicket(ticket);
    setIsTicketDetailActive(true);
    setMessagesLoading(true);

    try {
        const { data } = await apiClient.get<Ticket>(`/tickets/${ticket.id}`);
        if (data.messages) {
            data.messages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        }
        setActiveTicket(data);
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (error) {
        console.error(error);
        toast.error("خطا در بارگذاری پیام‌ها");
    } finally {
        setMessagesLoading(false);
    }
  };

  const handleReplySubmit = async () => {
    if (!activeTicket || !replyText.trim() || sendingReply) return;

    setSendingReply(true);
    try {
        const { data: newMessage } = await apiClient.post(`/tickets/${activeTicket.id}/reply`, {
            message: replyText.trim()
        });

        setActiveTicket(prev => {
            if (!prev) return null;
            return {
                ...prev,
                status: 'open', 
                messages: [...(prev.messages || []), newMessage]
            };
        });

        setReplyText("");
        toast.success("پاسخ شما ارسال شد.");
        setTickets(prev => prev.map(t => t.id === activeTicket.id ? { ...t, status: 'open' } : t));
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (error) {
        console.error("Reply Error:", error);
        toast.error("خطا در ارسال پاسخ.");
    } finally {
        setSendingReply(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fa-IR", { year: 'numeric', month: '2-digit', day: '2-digit' });
  };
  
  const getStatusLabel = (status: TicketStatus) => {
    if (status === "open") return "باز";
    if (status === "answered") return "پاسخ داده شده";
    if (status === "closed") return "بسته شده";
    return status;
  };
  
  const getStatusColor = (status: TicketStatus) => {
    if (status === "open") return "bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400";
    if (status === "answered") return "bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400";
    if (status === "closed") return "bg-gray-100 text-gray-700 dark:bg-zinc-700 dark:text-gray-400";
    return "bg-gray-100 text-gray-700";
  };

  const priorityLabels = {
    high: { text: "زیاد", color: "text-red-500 bg-red-500/10 border-red-500/20" },
    medium: { text: "متوسط", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
    low: { text: "کم", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" }
  };

  const hasInitialMessageInList = useMemo(() => {
    if (!activeTicket || !activeTicket.messages) return false;
    return activeTicket.messages.some(
      (m) => m.content.trim() === activeTicket.message.trim() && m.sender.role === 'user'
    );
  }, [activeTicket]);

  return (
    <div className="flex flex-col md:flex-row-reverse select-none min-h-screen bg-zinc-50 dark:bg-zinc-900 font-vazir overflow-hidden h-screen">
      <Toaster position="top-center" />
      <Sidebar />
      
      <div className="flex flex-col flex-1 md:m-3 h-full overflow-hidden" dir="rtl">
        <Header />

        <main dir="rtl" className="flex-1 p-4 sm:p-6 overflow-y-auto hide-scrollbar min-h-0 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-zinc-800 rounded-3xl p-5 border border-zinc-200/60 dark:border-zinc-700/50 shadow-sm">
            <div className="text-right">
              <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-amber-50">
                لیست تیکت‌های شما ({filteredTickets.length})
              </h3>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 font-bold">مرکز مدیریت و مکاتبات رسمی پشتیبانی هوتی‌بات</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto" dir="rtl">
              <input
                type="text"
                placeholder="جستجو در تیکت‌ها..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-white text-sm focus:border-purple-600 outline-none transition-all shadow-inner text-right"
              />
              <button
                type="button"
                className="bg-purple-600 hover:bg-purple-700 text-white py-2.5 px-5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 justify-center cursor-pointer shadow-md shadow-purple-500/10 whitespace-nowrap"
                onClick={() => setIsFormActive(true)}
              >
                <FaPlus className="text-xs" />
                ثبت درخواست جدید
              </button>
            </div>
          </div>

          <div className="flex gap-2 bg-white dark:bg-zinc-800 p-2 rounded-2xl border border-zinc-200/50 dark:border-zinc-700/40 w-max max-w-full overflow-x-auto hide-scrollbar" dir="rtl">
            {[
              { value: "all", label: "همه مکاتبات" },
              { value: "open", label: "درخواست‌های باز" },
              { value: "answered", label: "پاسخ داده شده" },
              { value: "closed", label: "بایگانی / بسته شده" },
            ].map((status) => (
              <button
                key={status.value}
                onClick={() => setStatusFilter(status.value as any)}
                className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  statusFilter === status.value
                    ? "bg-purple-600 text-white shadow-sm"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                }`}
              >
                {status.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex flex-col justify-center items-center h-64 space-y-3">
              <FaSpinner className="text-4xl text-purple-600 animate-spin" />
              <p className="text-zinc-400 dark:text-zinc-500 text-xs font-bold">در حال فراخوانی سرور تیکت‌ها...</p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-zinc-800 rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-700">
              <FaEnvelope className="text-5xl text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
              <p className="text-zinc-400 dark:text-zinc-500 text-xs font-bold">هیچ مکاتبه‌ای یافت نشد.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4" dir="rtl">
              {filteredTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  onClick={() => handleOpenTicket(ticket)}
                  className="bg-white dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/50 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-purple-300 dark:hover:border-purple-900/60 transition-all cursor-pointer flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0 text-right">
                    <div className="flex items-center gap-2.5 justify-start">
                      <div className="w-2.5 h-2.5 rounded-full bg-purple-600 shrink-0 shadow-sm shadow-purple-500/50" />
                      <h4 className="text-base font-black text-zinc-800 dark:text-white truncate">{ticket.subject}</h4>
                    </div>
                    <p className="text-zinc-400 dark:text-zinc-400 text-xs line-clamp-1 pr-5">{ticket.message}</p>
                  </div>

                  <div className="flex flex-row sm:flex-col items-center sm:items-end gap-3 shrink-0 w-full sm:w-auto justify-between sm:justify-start border-t sm:border-t-0 pt-3 sm:pt-0 border-zinc-100 dark:border-zinc-700/40">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black tracking-wide ${getStatusColor(ticket.status)}`}>
                        {getStatusLabel(ticket.status)}
                      </span>
                      {ticket.priority && (
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-black border ${priorityLabels[ticket.priority].color}`}>
                          {priorityLabels[ticket.priority].text}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500 text-[11px] font-bold">
                      <span className="flex items-center gap-1"><FaClock size={10} />{formatDate(ticket.createdAt)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* چت باکس تیکت انتخاب شده */}
      {isTicketDetailActive && activeTicket && (
        <div className="fixed inset-0 flex items-center justify-center z-[110] bg-zinc-950/70 backdrop-blur-md p-4">
          <div className="bg-white dark:bg-zinc-800 w-full max-w-2xl h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-zinc-100 dark:border-zinc-700" dir="rtl">
            
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-700 flex flex-row justify-between items-center bg-zinc-50 dark:bg-zinc-900/40 shrink-0 w-full">
              <div className="flex items-center gap-2.5 text-right">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500 shrink-0 shadow-sm shadow-green-400/50" />
                <div className="flex flex-col items-start">
                  <h3 className="font-black text-base text-zinc-800 dark:text-white leading-tight">{activeTicket.subject}</h3>
                  <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 mt-0.5">شناسه: {activeTicket.id.slice(0, 8).toUpperCase()}</span>
                </div>
              </div>
              <button 
                onClick={() => setIsTicketDetailActive(false)} 
                className="text-zinc-400 hover:text-red-500 font-bold text-xl cursor-pointer p-1.5 bg-zinc-200/50 dark:bg-zinc-700 rounded-full w-8 h-8 flex items-center justify-center transition-colors shadow-sm ml-0 mr-auto"
              >
                &times;
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-50 dark:bg-zinc-950 custom-scrollbar flex flex-col">
              {activeTicket.message && !hasInitialMessageInList && (
                <div className="w-full flex justify-start mb-2">
                   <div className="max-w-[85%] bg-purple-600 text-white rounded-2xl rounded-tr-none p-3.5 shadow-md text-right">
                      <p className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">{activeTicket.message}</p>
                      <span className="text-[9px] text-purple-200 mt-2 block text-left font-bold">
                         شما • {new Date(activeTicket.createdAt).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit'})}
                      </span>
                   </div>
                </div>
              )}

              {messagesLoading ? (
                <div className="flex justify-center py-4 my-auto"><FaSpinner className="animate-spin text-purple-500 text-xl" /></div>
              ) : (
                activeTicket.messages?.map((msg, idx) => {
                  const isAdmin = msg.sender.role === 'admin';
                  return (
                    // FIXED: رفع باگ justify-right نامعتبر و اصلاح منطق راست/چپ در RTL
                    <div key={idx} className={`w-full flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] p-3.5 rounded-2xl shadow-sm text-right ${
                        !isAdmin 
                          ? 'bg-purple-600 text-white rounded-tr-none shadow-purple-500/5' 
                          : 'bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-tl-none border border-zinc-200 dark:border-zinc-700/80' 
                      }`}>
                        <p className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        <span className={`text-[9px] mt-2 block text-left font-bold ${!isAdmin ? 'text-purple-200' : 'text-zinc-400 dark:text-zinc-500'}`}>
                          {!isAdmin ? 'شما' : msg.sender?.fullName || 'تیم پشتیبانی'} • {new Date(msg.createdAt).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit'})}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white dark:bg-zinc-800 border-t border-zinc-100 dark:border-zinc-700/80 shrink-0">
              {activeTicket.status === 'closed' ? (
                <div className="text-center text-red-500 text-xs p-2.5 bg-red-500/5 border border-red-500/10 rounded-xl font-bold text-right" dir="rtl">
                  این مکاتبه توسط کارشناسان پشتیبانی بایگانی و بسته شده است.
                </div>
              ) : (
                <div className="flex gap-2" dir="rtl">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleReplySubmit();
                      }
                    }}
                    placeholder="پاسخ خود را بنویسید..."
                    rows={2}
                    className="flex-1 px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 rounded-xl dark:bg-zinc-900 dark:text-white text-xs sm:text-sm focus:border-purple-600 outline-none resize-none hide-scrollbar shadow-inner text-right"
                  />
                  <button 
                    onClick={handleReplySubmit}
                    disabled={!replyText.trim() || sendingReply}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-5 rounded-xl disabled:opacity-50 transition-all flex items-center justify-center cursor-pointer shadow-md shadow-purple-500/10"
                  >
                    {sendingReply ? <FaSpinner className="animate-spin" /> : <FaPaperPlane className="text-sm scale-x-[-1]" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {isTicketFormActive && (
        <div className="fixed inset-0 flex items-center justify-center z-[110] bg-zinc-950/70 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <form
            onSubmit={handleSubmit}
            className="relative bg-white dark:bg-zinc-900 rounded-[32px] shadow-2xl w-full max-w-lg p-6 border border-zinc-100 dark:border-zinc-800 max-h-[92vh] overflow-y-auto hide-scrollbar text-right"
            dir="rtl"
          >
            <h2 className="text-xl sm:text-2xl text-center font-black text-zinc-900 dark:text-white mb-6">
              ارسال درخواست پشتیبانی جدید
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-zinc-500 dark:text-zinc-400 font-bold text-xs mb-1.5 text-right">موضوع درخواست *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="موضوع خود را وارد کنید..."
                  className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:border-purple-600 outline-none dark:bg-zinc-950 dark:text-white text-xs sm:text-sm shadow-inner text-right"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-bold text-xs mb-1.5 text-right">سرویس مربوطه</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:border-purple-600 outline-none dark:bg-zinc-950 dark:text-white text-xs sm:text-sm shadow-inner font-bold text-zinc-700 cursor-pointer text-right"
                  >
                    <option value="پشتیبانی">پشتیبانی عمومی</option>
                    <option value="مالی">امور مالی و فاکتورها</option>
                    <option value="فنی">امور فنی و هسته ربات</option>
                  </select>
                </div>

                <div className="relative">
                  <label className="block text-zinc-500 dark:text-zinc-400 font-bold text-xs mb-1.5 text-right">اولویت تیکت</label>
                  <button
                    type="button"
                    onClick={() => setIsPriorityOpen(!isPriorityOpen)}
                    className="w-full px-4 py-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs sm:text-sm font-bold flex justify-between items-center cursor-pointer text-zinc-800 dark:text-zinc-200 shadow-inner"
                  >
                    <span className={`px-2 py-0.5 rounded ${priorityLabels[priority].color.split(" ")[0]}`}>
                      {priorityLabels[priority].text}
                    </span>
                    <FaChevronDown className={`text-zinc-400 text-[10px] transition-transform duration-200 ${isPriorityOpen ? "rotate-180" : ""}`} />
                  </button>

                  {isPriorityOpen && (
                    <div className="absolute right-0 left-0 mt-1.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-zinc-100 dark:divide-zinc-800 animate-in slide-in-from-top-1">
                      {(["high", "medium", "low"] as PriorityType[]).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => {
                            setPriority(p);
                            setIsPriorityOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-right text-xs font-bold hover:bg-purple-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-colors flex items-center justify-between"
                        >
                          <span>اولویت {priorityLabels[p].text}</span>
                          {priority === p && <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-zinc-500 dark:text-zinc-400 font-bold text-xs mb-1.5 text-right">توضیحات تکمیلی *</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="توضیحات را در اینجا وارد کنید..."
                  rows={4}
                  className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-800 rounded-xl resize-none focus:border-purple-600 outline-none dark:bg-zinc-950 dark:text-white text-xs sm:text-sm shadow-inner hide-scrollbar text-right"
                ></textarea>
              </div>

              <div className="space-y-3 pt-1">
                {/* FIXED: اصلاح باگ تداخل flex-row-reverse با dir="rtl" */}
                <div className="bg-amber-500/5 border border-amber-500/10 text-amber-600 dark:text-amber-400 p-3.5 rounded-2xl flex flex-row items-start gap-3 text-right" dir="rtl">
                  <FaExclamationTriangle className="shrink-0 mt-0.5 text-sm" />
                  <p className="text-[10px] font-bold leading-relaxed text-right w-full">
                    توجه: لطفا از ارسال مدارک شناسایی، تعهدنامه‌ها و مدارک هویتی در این بخش خودداری فرمایید. فرمت‌های مجاز شامل تصاویر، PDF و اسناد متنی تا سقف حداکثر ۵ مگابایت است.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".jpg,.jpeg,.png,.gif,.bmp,.pdf,.txt,.doc,.docx"
                  />
                  
                  {selectedFile ? (
                    <div className="w-full flex justify-between items-center bg-zinc-100 dark:bg-zinc-950 px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800" dir="rtl">
                      <span className="text-[11px] font-bold text-zinc-600 dark:text-zinc-400 truncate max-w-[280px]">
                        📎 {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="text-red-500 p-1 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer"
                        title="حذف پیوست"
                      >
                        <FaTrashAlt size={12} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full border border-dashed border-zinc-300 dark:border-zinc-700 py-3 rounded-xl flex items-center justify-center gap-2 text-zinc-500 dark:text-zinc-400 text-xs font-bold bg-zinc-50/50 dark:bg-zinc-950/30 hover:bg-purple-500/5 hover:border-purple-500/30 transition-all cursor-pointer"
                    >
                      <FaPaperclip size={13} />
                      <span>انتخاب و الصاق فایل ضمیمه (حداکثر ۵ مگابایت)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6 border-t border-zinc-100 dark:border-zinc-800 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/10 cursor-pointer"
              >
                {isSubmitting ? <FaSpinner className="animate-spin" /> : <FaCheckCircle />}
                <span>{isSubmitting ? "در حال ثبت درخواست..." : "ارسال نهایی تیکت"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsFormActive(false);
                  setSelectedFile(null);
                }}
                className="flex-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 transition-all cursor-pointer"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}