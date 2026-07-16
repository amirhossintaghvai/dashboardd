// src/components/setting/UserInfo.tsx

import { FiSmartphone, FiEdit2, FiCheck, FiLoader } from "react-icons/fi";
import { useState, type ChangeEvent, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useUser } from "../../context/UserContext"; 
import apiClient from "../../api/apiClient"; 

type UserInfoState = {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  avatarUrl: string;
  subscription: string;
  accountType: string;
};

export default function UserInfo() {
  const { user, loading, setUser } = useUser();

  const [formData, setFormData] = useState<Partial<UserInfoState>>({
    fullName: "",
    username: "",
    email: "",
    phone: "",
    avatarUrl: "",
    subscription: "...",
    accountType: "...",
  });

  const [editMode, setEditMode] = useState({
    fullName: false,
    username: false,
    email: false,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false); 

  useEffect(() => {
    if (user) {
      let subscriptionText = "فاقد اشتراک"; 
      if (user.subscriptionStatus === 'active' && user.subscriptionType) {
        subscriptionText = user.subscriptionType;
      }
      setFormData({
        fullName: user.fullName || "",
        username: user.username || "",
        email: user.email || "",
        phone: user.phone || "",
        avatarUrl: user.avatarUrl || "",
        subscription: subscriptionText, 
        accountType: user.personType === 'legal' ? "حقوقی" : "حقیقی",
      });
    }
  }, [user]); 

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        toast.error("فایل انتخاب شده عکس نیست.");
        return;
    }
    if (file.size > 1024 * 1024 * 2) { 
        toast.error("حجم فایل باید کمتر از 2 مگابایت باشد.");
        return;
    }

    setIsUploading(true);
    const toastId = toast.loading("در حال آپلود عکس...");
    const formDataObj = new FormData();
    formDataObj.append('avatar', file); 

    try {
        const response = await apiClient.post("/setting/avatar-upload", formDataObj, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        setUser(response.data); 
        toast.success("عکس پروفایل با موفقیت ذخیره شد.", { id: toastId });
    } catch (err: any) {
        if (err.response && err.response.data && err.response.data.error) {
            toast.error(err.response.data.error, { id: toastId });
        } else {
            toast.error("خطا در آپلود عکس.", { id: toastId });
        }
        console.error(err);
    } finally {
        setIsUploading(false);
    }
  };

  const handleChange = (field: keyof UserInfoState, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = async (field: keyof typeof editMode) => {
    const fieldMap: { [key: string]: keyof UserInfoState } = {
      fullName: "fullName",
      username: "username",
      email: "email",
    };
    
    const dataField = fieldMap[field];
    if (!dataField) return;

    setIsSaving(true);
    try {
      const response = await apiClient.put("/setting/user-info", {
        [dataField]: formData[dataField],
      });
      
      setUser(response.data); 
      setEditMode({ ...editMode, [field]: false });
      toast.success("تغییرات ذخیره شد");
    } catch (err: any) {
      if (err.response && err.response.data && (err.response.data.message || err.response.data.error)) {
        toast.error(err.response.data.message || err.response.data.error);
      } else {
        toast.error("خطا در ذخیره تغییرات.");
      }
    } finally {
      setIsSaving(false);
    }
  };
  
  if (loading && !user) {
    return (
      <div className="flex justify-center items-center p-10">
        <FiLoader className="animate-spin text-purple-500 text-3xl" />
      </div>
    );
  }

  const getFullAvatarUrl = () => {
    if (!formData.avatarUrl) return '/defaults/avatar.png'; 
    if (formData.avatarUrl.startsWith('http') || formData.avatarUrl.startsWith('blob:')) {
      return formData.avatarUrl; 
    }
    const backendBaseUrl = apiClient.defaults.baseURL?.replace('/api', ''); 
    return `${backendBaseUrl}${formData.avatarUrl}`;
  }

  return (
    <div className="w-full max-w-lg mx-auto bg-white dark:bg-zinc-800 rounded-3xl p-6 md:p-8 shadow-xl border border-gray-100 dark:border-zinc-700/40">
      <Toaster position="top-center" />

      <div className="text-gray-700 dark:text-gray-200 flex flex-col items-center gap-6">
        
        {/* AVATAR BLOCK WITH GLOW border */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-tr from-[#C85CFF] to-[#5A189A] rounded-full blur-sm opacity-40 group-hover:opacity-70 transition duration-300"></div>
          <img
            src={getFullAvatarUrl()}
            key={formData.avatarUrl} 
            alt="Profile"
            className="w-28 h-28 rounded-full object-cover border-4 border-white dark:border-zinc-800 shadow-md relative z-10"
          />
          <label
            htmlFor="profileImage"
            className={`absolute bottom-1 right-1 bg-[#C85CFF] p-2.5 rounded-full cursor-pointer hover:scale-105 hover:bg-[#a44cd1] shadow-md transition-all duration-200 z-20 ${
              isUploading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isUploading ? (
              <FiLoader className="text-white text-sm animate-spin" />
            ) : (
              <FiEdit2 className="text-white text-xs" />
            )}
            <input
              type="file"
              id="profileImage"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
              disabled={isUploading}
            />
          </label>
        </div>
        
        {/* SUBSCRIPTION STATS HEADER */}
        <div className="flex flex-row gap-3 w-full justify-center">
          <div className="bg-gradient-to-r from-[#C85CFF] to-[#903db9] text-white px-4 py-2 rounded-xl text-xs md:text-sm font-bold shadow-md shadow-purple-500/10">
            اشتراک شما: {formData.subscription || "فاقد اشتراک"}
          </div>

          <div className="bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-xl text-xs md:text-sm font-bold border border-gray-200/60 dark:border-zinc-700">
            نوع حساب: {formData.accountType}
          </div>
        </div>

        {/* DATA FORM WRAPPER CONTAINER */}
        <div className="flex flex-col gap-4 w-full mt-2">
          
          {/* Full Name Input Block */}
          <div className="flex items-center justify-between bg-gray-50/80 dark:bg-zinc-900/40 border border-gray-100 dark:border-zinc-700/50 rounded-2xl p-4 transition-all focus-within:border-[#C85CFF]">
            <div className="flex-1">
              {editMode.fullName ? (
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleChange("fullName", e.target.value)}
                  className="bg-transparent border-b border-[#C85CFF]/60 outline-none w-full text-right font-semibold text-sm dark:text-gray-100 pb-1"
                  placeholder="نام و نام خانوادگی"
                />
              ) : (
                <span className="text-sm font-bold text-gray-800 dark:text-gray-100">
                  {formData.fullName || "نام و نام خانوادگی وارد نشده"}
                </span>
              )}
            </div>
            <button
              onClick={() => editMode.fullName ? handleSave("fullName") : setEditMode({ ...editMode, fullName: true })}
              className="text-[#8742a9] hover:text-[#C85CFF] p-1.5 rounded-lg hover:bg-purple-50 dark:hover:bg-zinc-800 transition shrink-0 cursor-pointer mr-2"
              disabled={isSaving}
            >
              {isSaving && editMode.fullName ? <FiLoader className="animate-spin" /> : (editMode.fullName ? <FiCheck size={18} /> : <FiEdit2 size={16} />)}
            </button>
          </div>
          
          {/* Username Input Block */}
          <div className="flex items-center justify-between bg-gray-50/80 dark:bg-zinc-900/40 border border-gray-100 dark:border-zinc-700/50 rounded-2xl p-4 transition-all focus-within:border-[#C85CFF]">
            <div className="flex-1">
              {editMode.username ? (
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => handleChange("username", e.target.value)}
                  className="bg-transparent border-b border-[#C85CFF]/60 outline-none w-full text-right font-semibold text-sm dark:text-gray-100 pb-1"
                  placeholder="نام کاربری"
                />
              ) : (
                <span className="text-sm font-bold text-gray-800 dark:text-gray-100">
                  {formData.username || "نام کاربری وارد نشده"}
                </span>
              )}
            </div>
            <button
              onClick={() => editMode.username ? handleSave("username") : setEditMode({ ...editMode, username: true })}
              className="text-[#8742a9] hover:text-[#C85CFF] p-1.5 rounded-lg hover:bg-purple-50 dark:hover:bg-zinc-800 transition shrink-0 cursor-pointer mr-2"
              disabled={isSaving}
            >
              {isSaving && editMode.username ? <FiLoader className="animate-spin" /> : (editMode.username ? <FiCheck size={18} /> : <FiEdit2 size={16} />)}
            </button>
          </div>

          {/* Phone Block (Not Editable - High UX Clarity) */}
          <div className="flex items-center justify-between bg-gray-100/40 dark:bg-zinc-900/10 border border-gray-200/30 dark:border-zinc-800/30 rounded-2xl p-4 opacity-70 cursor-not-allowed">
            <span className="text-sm font-bold text-gray-400 dark:text-zinc-500" style={{ direction: "ltr" }}>
              {formData.phone}
            </span>
            <div className="flex items-center gap-2 text-gray-400 dark:text-zinc-500">
              <span className="text-xs font-semibold">تلفن همراه (غیرقابل تغییر)</span>
              <FiSmartphone size={18} />
            </div>
          </div>

          {/* Email Input Block */}
          <div className="flex items-center justify-between bg-gray-50/80 dark:bg-zinc-900/40 border border-gray-100 dark:border-zinc-700/50 rounded-2xl p-4 transition-all focus-within:border-[#C85CFF]">
            <div className="flex-1">
              {editMode.email ? (
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="bg-transparent border-b border-[#C85CFF]/60 outline-none w-full text-right font-semibold text-sm dark:text-gray-100 pb-1"
                  placeholder="ایمیل"
                />
              ) : (
                <span className="text-sm font-bold text-gray-800 dark:text-gray-100">
                  {formData.email || "ایمیل وارد نشده"}
                </span>
              )}
            </div>
            <button
              onClick={() => editMode.email ? handleSave("email") : setEditMode({ ...editMode, email: true })}
              className="text-[#8742a9] hover:text-[#C85CFF] p-1.5 rounded-lg hover:bg-purple-50 dark:hover:bg-zinc-800 transition shrink-0 cursor-pointer mr-2"
              disabled={isSaving}
            >
              {isSaving && editMode.email ? <FiLoader className="animate-spin" /> : (editMode.email ? <FiCheck size={18} /> : <FiEdit2 size={16} />)}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}