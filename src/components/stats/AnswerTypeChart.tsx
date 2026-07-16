// src/components/stats/AnswerTypeChart.tsx
import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface ChartDataProps {
  data?: {
    weekly?: Array<{ name: string; value: number }>;
    monthly?: Array<{ name: string; value: number }>;
    yearly?: Array<{ name: string; value: number }>;
  };
}

export default function AnswerTypeChart({ data }: ChartDataProps) {
  const [timeRange, setTimeRange] = useState<"weekly" | "monthly" | "yearly">("weekly");

  const fallbackData = {
    weekly: [
      { name: "شنبه", value: data?.weekly?.[0]?.value || 0 },
      { name: "یک‌شنبه", value: data?.weekly?.[1]?.value || 0 },
      { name: "دوشنبه", value: data?.weekly?.[2]?.value || 0 },
      { name: "سه‌شنبه", value: data?.weekly?.[3]?.value || 0 },
      { name: "چهارشنبه", value: data?.weekly?.[4]?.value || 0 },
      { name: "پنج‌شنبه", value: data?.weekly?.[5]?.value || 0 },
      { name: "جمعه", value: data?.weekly?.[6]?.value || 0 },
    ],
    monthly: data?.monthly || [
      { name: "هفته اول", value: 0 },
      { name: "هفته دوم", value: 0 },
      { name: "هفته سوم", value: 0 },
      { name: "هفته چهارم", value: 0 },
    ],
    yearly: data?.yearly || [
      { name: "بهار", value: 0 },
      { name: "تابستان", value: 0 },
      { name: "پاییز", value: 0 },
      { name: "زمستان", value: 0 },
    ]
  };

  const activeData = fallbackData[timeRange];

  return (
    <div className="bg-white dark:bg-zinc-800 p-5 rounded-3xl border border-zinc-100 dark:border-zinc-700/50 shadow-sm w-full h-[400px] flex flex-col overflow-hidden">
      
      {/* ─── هدر و تب‌های تغییر بازه زمانی ─── */}
      <div className="flex flex-row-reverse justify-between items-center mb-6" dir="ltr">
        <h4 className="text-sm md:text-base font-bold text-zinc-800 dark:text-zinc-200">
          بردار روند تراکم گفتگوها
        </h4>
        
        <div className="flex bg-gray-50 dark:bg-zinc-900 p-1 rounded-xl border border-gray-100 dark:border-zinc-800" dir="rtl">
          <button
            type="button"
            onClick={() => setTimeRange("weekly")}
            className={`px-3 py-1.5 text-[11px] md:text-xs font-bold rounded-lg transition-all cursor-pointer ${
              timeRange === "weekly" 
                ? "bg-white dark:bg-zinc-800 text-[#C85CFF] shadow-sm" 
                : "text-gray-400 hover:text-gray-600 dark:hover:text-zinc-300"
            }`}
          >
            بازه هفتگی
          </button>
          <button
            type="button"
            onClick={() => setTimeRange("monthly")}
            className={`px-3 py-1.5 text-[11px] md:text-xs font-bold rounded-lg transition-all cursor-pointer ${
              timeRange === "monthly" 
                ? "bg-white dark:bg-zinc-800 text-[#C85CFF] shadow-sm" 
                : "text-gray-400 hover:text-gray-600 dark:hover:text-zinc-300"
            }`}
          >
            بازه ماهانه
          </button>
          <button
            type="button"
            onClick={() => setTimeRange("yearly")}
            className={`px-3 py-1.5 text-[11px] md:text-xs font-bold rounded-lg transition-all cursor-pointer ${
              timeRange === "yearly" 
                ? "bg-white dark:bg-zinc-800 text-[#C85CFF] shadow-sm" 
                : "text-gray-400 hover:text-gray-600 dark:hover:text-zinc-300"
            }`}
          >
            سنواتی / سالانه
          </button>
        </div>
      </div>

      {/* ─── نمودار خطی با استایل فیکس‌شده برای نوشته‌های زیر چارت ─── */}
      <div className="flex-1 w-full min-h-0" dir="ltr" style={{ overflow: "visible" }}>
        <ResponsiveContainer width="100%" height="100%">
          {/* FIXED: افزایش فاصله مارجین پایین (bottom: 25) برای ایجاد فضای کافی برای متن نوشته‌ها */}
          <LineChart data={activeData} margin={{ top: 10, right: 20, left: -20, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#a1a1aa" strokeOpacity={0.15} />
            
            {/* FIXED: تنظیم تراز عمودی نوشته‌ها (dy={10}) تا دقیقاً در کادر چارت جا بشن و بریده نشن */}
            <XAxis 
              dataKey="name" 
              tick={{ fill: '#9ca3af', fontSize: 11, fontFamily: 'inherit', fontWeight: 600 }} 
              axisLine={{ stroke: '#52525b', strokeOpacity: 0.2 }}
              tickLine={false}
              dy={10}
            />
            
            <YAxis 
              tick={{ fill: '#9ca3af', fontSize: 11, fontFamily: 'inherit', fontWeight: 600 }} 
              axisLine={false}
              tickLine={false}
              dx={-10}
            />
            
            <Tooltip 
              contentStyle={{ 
                borderRadius: '12px', 
                border: '1px solid rgba(200, 92, 255, 0.2)', 
                boxShadow: '0 4px 15px rgba(0,0,0,0.08)', 
                direction: 'rtl', 
                fontFamily: 'inherit', 
                fontSize: '12px',
                fontWeight: 'bold',
                backgroundColor: 'rgba(255, 255, 255, 0.95)'
              }}
              itemStyle={{ color: '#C85CFF' }}
            />
            
            <Line 
              type="linear" 
              dataKey="value" 
              stroke="#C85CFF" 
              strokeWidth={3}
              dot={{ r: 4, fill: '#C85CFF', stroke: '#fff', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#C85CFF', stroke: '#fff', strokeWidth: 2 }}
              animationDuration={500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}