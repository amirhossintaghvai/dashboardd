// src/components/stats/PlatformChart.tsx
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

interface PlatformChartProps {
  data: {
    telegram: number;
    bale: number;
    web: number;
  };
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div
      className="bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl shadow-xl px-4 py-2.5 text-right"
      style={{ fontFamily: "Tahoma, sans-serif", minWidth: 100 }}
    >
      <p className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">{item.name}</p>
      <p className="text-base font-black mt-0.5" style={{ color: item.payload.color }}>
        {(item.value as number).toLocaleString("en-US")}
      </p>
    </div>
  );
};

const CustomLegend = ({ payload }: any) => (
  <div className="flex justify-center gap-5 flex-wrap pt-2" style={{ fontFamily: "Tahoma, sans-serif" }}>
    {payload.map((entry: any, i: number) => (
      <div key={i} className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
        <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">{entry.value}</span>
      </div>
    ))}
  </div>
);

export default function PlatformChart({ data }: PlatformChartProps) {
  const chartData = [
    { name: "تلگرام", value: data?.telegram || 0, color: "#0088FE" },
    { name: "بله",    value: data?.bale      || 0, color: "#00C49F" },
    { name: "وب چت", value: data?.web        || 0, color: "#FFBB28" },
  ];
  const total = chartData.reduce((s, d) => s + d.value, 0);

  return (
    <div className="bg-white dark:bg-zinc-800 p-5 rounded-3xl border border-zinc-100 dark:border-zinc-700/50 shadow-sm flex flex-col gap-1" style={{ height: 300 }}>
      <div className="shrink-0 text-right">
        <h4 className="text-sm font-black text-zinc-800 dark:text-amber-50">تراکم گفتگوها بر اساس پلتفرم</h4>
        <p className="text-[11px] text-zinc-400 font-medium mt-0.5">توزیع پیام‌ها بین پلتفرم‌های متصل</p>
      </div>

      <div className="relative" style={{ height: 210 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="48%"
              innerRadius="38%"
              outerRadius="60%"
              paddingAngle={4}
              dataKey="value"
            >
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.color} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<CustomLegend />} />
          </PieChart>
        </ResponsiveContainer>

        <div
          className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
          style={{ paddingBottom: 36 }}
        >
          <span className="text-lg font-black text-zinc-800 dark:text-white" style={{ fontFamily: "Tahoma" }}>
            {total.toLocaleString("en-US")}
          </span>
          <span className="text-[10px] text-zinc-400 font-bold">کل</span>
        </div>
      </div>
    </div>
  );
}