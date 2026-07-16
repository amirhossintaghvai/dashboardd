import { useState } from "react";
import { FaEnvelope, FaEnvelopeOpen, FaTrash, FaCheck, FaSpinner } from "react-icons/fa";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { useAnnouncement } from "../context/AnnouncementContext";
import type { Announcement as AnnouncementType } from "../context/AnnouncementContext";

export default function Announcement() {
  const { 
    announcements, 
    loading, 
    markAsRead, 
    markAllAsRead, 
    deleteAnnouncement 
  } = useAnnouncement();
  
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<AnnouncementType | null>(null);

  const handleDelete = (id: string) => {
    const confirmDelete = window.confirm("آیا از حذف این اعلان مطمئن هستید؟");
    if (confirmDelete) {
      deleteAnnouncement(id);
    }
  };

  const openModal = (announcement: AnnouncementType) => {
    setSelectedAnnouncement(announcement);
    if (!announcement.read) {
      markAsRead(announcement.id);
    }
  };

  const closeModal = () => {
    setSelectedAnnouncement(null);
  };

  const truncateText = (text: string, wordLimit: number) => {
    const words = text.split(" ");
    if (words.length <= wordLimit) return text;
    return words.slice(0, wordLimit).join(" ") + " ...";
  };
  
  const formatDateTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const formattedDate = date.toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' });
      const formattedTime = date.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
      return { date: formattedDate, time: formattedTime };
    } catch (e) {
      return { date: 'تاریخ نامعتبر', time: 'زمان نامعتبر' };
    }
  };

  return (
    <div className="flex flex-row-reverse select-none">
      <Sidebar />
      <div
        className="flex flex-row flex-1 dark:bg-zinc-900 min-h-screen"
        dir="rtl"
      >
        <div className="h-100 flex-1 md:m-3">
          <Header />
          <div className="flex justify-between items-center px-5 mt-5">
            <h2 className="text-2xl md:text-3xl font-bold dark:text-amber-50 md:text-right">
              اعلانات
            </h2>
          </div>
          <div className="mt-3 mr-8">
            <button
              onClick={() => markAllAsRead()}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg cursor-pointer text-sm md:text-base shadow-md transition-all duration-300 disabled:opacity-50"
              disabled={loading || announcements.filter(a => !a.read).length === 0}
            >
              خواندن همه
            </button>
          </div>

          <div className="flex flex-col gap-4 px-4 md:px-8 mt-5">
            {loading ? (
              <div className="flex justify-center items-center p-10">
                <FaSpinner className="animate-spin text-purple-500 text-3xl" />
              </div>
            ) : announcements.length === 0 ? (
              <div className="text-center text-zinc-500 dark:text-zinc-400 mt-10">
                اعلانی وجود ندارد
              </div>
            ) : (
              announcements.map((item) => {
                const { date, time } = formatDateTime(item.createdAt);
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between border rounded-xl p-3 md:p-4 shadow-md ${
                      item.read
                        ? "bg-zinc-100 dark:bg-zinc-800 border-zinc-700 opacity-60"
                        : "bg-purple-50 dark:bg-zinc-700 border-purple-400"
                    }  hover:shadow-lg`}
                  >
                    <div className="flex items-center gap-3 flex-1 cursor-pointer" onClick={() => openModal(item)}>
                      {item.read ? (
                        <FaEnvelopeOpen className="text-purple-500 text-lg md:text-xl" />
                      ) : (
                        <FaEnvelope className="text-purple-600 text-lg md:text-xl animate-pulse" />
                      )}

                      <div className="flex flex-col gap-1">
                        <h3
                          className={`font-bold text-sm md:text-base ${
                            item.read
                              ? "text-zinc-700 dark:text-zinc-200"
                              : "text-purple-700 dark:text-purple-300"
                          }`}
                        >
                          {item.title}
                        </h3>

                        <p className="text-xs md:text-sm text-zinc-500 dark:text-zinc-300 leading-relaxed">
                          {item.message.split(" ").length >
                          (window.innerWidth < 768 ? 5 : 20) ? (
                            <>
                              {truncateText(
                                item.message,
                                window.innerWidth < 768 ? 5 : 20
                              )}
                              <button
                                onClick={(e) => { e.stopPropagation(); openModal(item); }}
                                className="text-purple-600 dark:text-purple-400 font-medium ml-2 underline cursor-pointer"
                              >
                                مشاهده کامل
                              </button>
                            </>
                          ) : (
                            item.message
                          )}
                        </p>

                        <div className="flex gap-2 text-xs md:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                          <span>{date}</span>
                          <span>•</span>
                          <span>{time}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-2 ml-3 mr-2">
                      <button
                        onClick={() => markAsRead(item.id)}
                        disabled={item.read}
                        className={`flex items-center gap-1 px-3 py-2 md:px-3 md:py-2 rounded-lg cursor-pointer text-xs md:text-xs font-medium transition-all duration-300 ${
                          item.read
                            ? "bg-zinc-300 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200 opacity-50 cursor-not-allowed"
                            : "bg-[#9810FA] hover:bg-[#8b0de4] text-white"
                        }`}
                      >
                        <FaCheck className="text-sm" />
                        <span>{item.read ? "خوانده شده" : "خواندن"}</span>
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="flex items-center gap-1 px-4 py-2 md:px-3 md:py-2 cursor-pointer rounded-lg bg-red-100 border border-red-500 hover:bg-red-500 hover:text-gray-50 text-red-500 text-xs font-medium transition-all duration-300"
                      >
                        <FaTrash className="text-sm" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          
        </div>
      </div>

      {selectedAnnouncement && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
          onClick={closeModal}
        >
          <div
            className="bg-white dark:bg-zinc-800 rounded-xl p-6 max-w-md w-11/12 text-right shadow-2xl"
            onClick={(e) => e.stopPropagation()} 
          >
            <h3 className="text-xl font-bold text-purple-700 dark:text-purple-400 mb-3">
              {selectedAnnouncement.title}
            </h3>
            <p className="text-zinc-700 dark:text-zinc-200 leading-relaxed">
              {selectedAnnouncement.message}
            </p>
            <div className="flex justify-end mt-6">
              <button
                onClick={closeModal}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-all"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}