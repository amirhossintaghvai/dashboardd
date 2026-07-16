import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: "چگونه می‌توانم حساب کاربری بسازم؟",
      answer:
        "برای ساخت حساب کافیست به صفحه ثبت‌نام بروید، اطلاعات خواسته‌شده را وارد کنید و دکمه ثبت‌نام را بزنید. سپس از طریق ایمیل حساب خود را فعال کنید.",
    },
    {
      question: "آیا می‌توانم چند دستگاه را همزمان متصل کنم؟",
      answer:
        "بله، در پلن‌های مختلف تعداد دستگاه‌های مجاز متفاوت است. در صفحه تنظیمات می‌توانید دستگاه‌های فعال خود را مدیریت کنید.",
    },
    {
      question: "روش پرداخت اشتراک چگونه است؟",
      answer:
        "برای تمدید یا خرید اشتراک کافیست وارد حساب خود شوید و در بخش اشتراک‌ها، پلن مورد نظر را انتخاب کرده و از طریق درگاه بانکی پرداخت کنید.",
    },
    {
      question: "چگونه با پشتیبانی تماس بگیرم؟",
      answer:
        "می‌توانید از بخش تیکت‌ها برای ارسال پیام به پشتیبانی استفاده کنید یا از طریق آیکون پشتیبانی در پایین صفحه با ما در تماس باشید.",
    },
    {
      question: "آیا اطلاعات من محفوظ است؟",
      answer:
        "بله، تمامی داده‌های شما با پروتکل‌های امنیتی رمزگذاری شده و ما هرگز اطلاعات شخصی شما را به اشخاص ثالث نمی‌فروشیم یا منتقل نمی‌کنیم.",
    },
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="flex flex-col items-center justify-center px-4 md:px-10 mt-3">

      <div className="w-full max-w-2xl space-y-4">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="bg-gray-100 dark:bg-zinc-800 rounded-2xl shadow-md overflow-hidden"
          >
            <button
              onClick={() => toggleFAQ(index)}
              className="w-full flex justify-between items-center text-right p-5 focus:outline-none cursor-pointer"
            >
              <span className="font-medium text-gray-800 dark:text-gray-200">
                {faq.question}
              </span>
              <FiChevronDown
                size={22}
                className={`transition-transform duration-300 dark:text-amber-50 ${
                  openIndex === index ? "rotate-180 text-purple-500 dark:text-purple-500" : ""
                }`}
              />
            </button>

            <div
              className={`transition-all duration-300 overflow-hidden ${
                openIndex === index ? "max-h-40 p-5 pt-0" : "max-h-0 p-0"
              }`}
            >
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-7">
                {faq.answer}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
