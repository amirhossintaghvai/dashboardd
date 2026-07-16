import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import type { ReactNode } from "react";
import apiClient from "../api/apiClient"; // (این فایل باید از قبل ساخته شده باشه)

//
// --- این خط مهم‌ترین بخشه ---
//
export interface Announcement {
  id: string;
  title: string;
  message: string;
  read: boolean;
  userId: string;
  createdAt: string;
}
//
// -----------------------------
//

interface AnnouncementContextType {
  announcements: Announcement[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
}

const AnnouncementContext = createContext<AnnouncementContextType | undefined>(
  undefined
);

export const AnnouncementProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // apiClient باید توکن رو اتوماتیک بفرسته
      const response = await apiClient.get("/announcements");
      const data: { announcements: Announcement[]; unreadCount: number } =
        response.data;
      setAnnouncements(data.announcements || []);
    } catch (err: any) {
      if (err.response && err.response.status === 401) {
        setError("User is not authenticated.");
      } else {
        setError("Failed to fetch announcements.");
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const markAsRead = async (id: string) => {
    try {
      await apiClient.patch(`/announcements/${id}/read`);
      setAnnouncements((prev) =>
        prev.map((a) => (a.id === id ? { ...a, read: true } : a))
      );
    } catch (err: any) {
      setError(err.message);
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiClient.post("/announcements/read-all");
      setAnnouncements((prev) => prev.map((a) => ({ ...a, read: true })));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const deleteAnnouncement = async (id: string) => {
    try {
      await apiClient.delete(`/announcements/${id}`);
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const unreadCount = useMemo(() => {
    return announcements.filter((a) => !a.read).length;
  }, [announcements]);

  const value = {
    announcements,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteAnnouncement,
  };

  return (
    <AnnouncementContext.Provider value={value}>
      {children}
    </AnnouncementContext.Provider>
  );
};

export const useAnnouncement = () => {
  const context = useContext(AnnouncementContext);
  if (context === undefined) {
    throw new Error(
      "useAnnouncement must be used within an AnnouncementProvider"
    );
  }
  return context;
};