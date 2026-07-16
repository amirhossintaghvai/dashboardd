import { useState } from "react";
import { FiPlayCircle } from "react-icons/fi";

export default function VideoGuide() {
  const guides = [
    {
      id: 1,
      title: "آموزش ورود و ثبت‌نام در پنل",
      desc: "در این ویدیو نحوه ساخت حساب کاربری، ورود به حساب و تنظیمات اولیه پنل را یاد می‌گیرید.",
      thumbnail: "/imgs/thumbnails/guide1.jpg",
      video: "/videos/guide1.mp4",
    },
    {
      id: 2,
      title: "مدیریت تیکت‌ها و پشتیبانی",
      desc: "در این بخش با نحوه ارسال، مشاهده و پیگیری تیکت‌های پشتیبانی آشنا می‌شوید.",
      thumbnail: "/imgs/thumbnails/guide2.jpg",
      video: "/videos/guide2.mp4",
    },
    {
      id: 3,
      title: "فعالسازی اشتراک و مشاهده فاکتورها",
      desc: "یاد می‌گیرید چگونه اشتراک‌های خود را فعال کنید و وضعیت فاکتورهای پرداختی را بررسی کنید.",
      thumbnail: "/imgs/thumbnails/guide3.jpg",
      video: "/videos/guide3.mp4",
    },
    {
      id: 4,
      title: "تنظیمات حساب و اعلان‌ها",
      desc: "در این قسمت نحوه ویرایش اطلاعات کاربری و مدیریت اعلان‌ها را آموزش می‌دهیم.",
      thumbnail: "/imgs/thumbnails/guide4.jpg",
      video: "/videos/guide4.mp4",
    },
  ];

  const [playing, setPlaying] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-8 px-4 md:px-8 ">
      {guides.map((item) => (
        <div
          key={item.id}
          className="flex flex-col md:flex-row items-center bg-gradient-to-br from-purple-500/10 to-sky-500/10 dark:from-zinc-800 dark:to-zinc-700 rounded-2xl shadow-xl border border-purple-300/30 hover:border-purple-400/60 transition-all duration-300 overflow-hidden backdrop-blur-lg"
        >
          {/* بخش ویدیو */}
          <div className=" w-full md:w-110 h-60 md:h-72 flex items-center justify-center">
            {playing === item.id ? (
              <video
                src={item.video}
                controls
                autoPlay
                className="w-full h-full object-cover rounded-none"
              />
            ) : (
              <div
                onClick={() => setPlaying(item.id)}
                className="w-full h-full bg-gradient-to-tr from-purple-700 to-purple-500 flex items-center justify-center cursor-pointer relative group"
              >
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-50 transition-opacity duration-300"
                />
                <FiPlayCircle
                  size={80}
                  className="text-white z-10 opacity-90 group-hover:scale-110 transition-transform duration-300 drop-shadow-lg"
                />
                <div className="absolute bottom-3 right-3 bg-white/20 backdrop-blur-md text-white text-xs px-3 py-1 rounded-full">
                  برای مشاهده کلیک کنید
                </div>
              </div>
            )}
          </div>

          {/* بخش توضیحات */}
          <div className="flex flex-col justify-center items-start w-full md:w-100 p-6 md:p-10 text-right space-y-3">
            <h3 className="text-xl md:text-2xl font-bold text-purple-700 dark:text-purple-300 mb-2">
              {item.title}
            </h3>
            <p className="text-gray-700 dark:text-gray-300 leading-7 text-sm md:text-base">
              {item.desc}
            </p>
            <div className="flex flex-wrap gap-3 mt-3">
              <span className="bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full text-xs">
                ویدیو آموزشی
              </span>
              <span className="bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 px-3 py-1 rounded-full text-xs">
                مشاهده آسان
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
