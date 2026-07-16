import { Link } from "react-router-dom";
// --- MODIFIED: Fixed the import path (two levels up) ---
import { useAnnouncement } from "../../context/AnnouncementContext";
// ---
import { FaSpinner } from "react-icons/fa";
import { format } from "date-fns-jalali";

// Helper to format the date
const formatRelativeDate = (dateString: string) => {
  try {
    // We assume the backend sends ISO string (e.g., createdAt)
    return format(new Date(dateString), "yyyy/MM/dd");
  } catch (error) {
    console.error("Error formatting date:", error);
    return dateString; // Fallback
  }
};

export default function AnnouncementDD() {
  // Get data and functions from the context
  const { announcements, loading, markAsRead } = useAnnouncement();

  // Show only the first 5 announcements in the dropdown
  const announcementsToShow = announcements.slice(0, 5);

  // Handle click on an item: mark as read if it's unread
  const handleClick = (id: string, isRead: boolean) => {
    if (!isRead) {
      markAsRead(id); // Call the API function from context
    }
  };

  return (
    <div
      className="absolute left-0 md:right-0 mt-3 w-80 bg-white dark:bg-zinc-900 shadow-xl 
          rounded-2xl overflow-hidden border border-gray-100 z-50 dark:border-purple-800 dark:shadow-zinc-900"
    >
      <div className="max-h-72 overflow-y-auto">
        {loading && (
          <div className="flex justify-center items-center h-20">
            <FaSpinner className="animate-spin text-purple-600" size={24} />
          </div>
        )}

        {!loading && announcementsToShow.length === 0 && (
          <p className="text-center text-gray-500 p-4">هیچ اعلانی وجود ندارد.</p>
        )}

        {!loading &&
          announcementsToShow.map((notif) => (
            <div
              key={notif.id}
              onClick={() => handleClick(notif.id, notif.read)}
              className={`px-4 py-3 transition-colors cursor-pointer ${
                notif.read
                  ? "bg-white dark:bg-zinc-900"
                  : "bg-purple-50 dark:bg-zinc-800"
              } hover:bg-gray-100 dark:hover:bg-zinc-700`}
            >
              <p className="flex items-center text-sm font-medium text-gray-800 dark:text-gray-200">
                {!notif.read && (
                  <span className="w-2 h-2 bg-purple-500 rounded-full ml-2 flex-shrink-0"></span>
                )}
                {notif.title}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {formatRelativeDate(notif.createdAt)}
              </p>
            </div>
          ))}
      </div>
      <div className="border-t border-gray-200 dark:border-zinc-800 text-center">
        <Link to={"/announcement"}>
          <button
            className="w-full py-3 text-purple-600 font-semibold hover:bg-purple-50 
              dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            مشاهده همه پیام‌ها
          </button>
        </Link>
      </div>
    </div>
  );
}