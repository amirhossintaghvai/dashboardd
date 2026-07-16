// src/components/stats/AutomationChart.tsx
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

interface AutomationChartProps {
  data: {
    ai: number;
    smart: number;
  };
}

export default function AutomationChart({ data }: AutomationChartProps) {
  const ai    = data?.ai    || 0;
  const smart = data?.smart || 0;
  const total = ai + smart;

  const automationPct = total > 0 ? Math.round((ai / total) * 100) : 0;

  const gaugeData = [
    { value: automationPct,       color: "#C85CFF" },
    { value: 100 - automationPct, color: "#f4f4f5" },
  ];

  const badgeColor =
    automationPct >= 80 ? "#22c55e" :
    automationPct >= 50 ? "#f59e0b" : "#ef4444";

  const badgeLabel =
    automationPct >= 80 ? "عالی" :
    automationPct >= 50 ? "متوسط" : "پایین";

  return (
    <div className="bg-white dark:bg-zinc-800 p-5 rounded-3xl border border-zinc-100 dark:border-zinc-700/50 shadow-sm flex flex-col gap-1" style={{ height: 300 }}>
      <div className="shrink-0 text-right">
        <h4 className="text-sm font-black text-zinc-800 dark:text-amber-50">نرخ بهره‌وری اتوماسیون</h4>
        <p className="text-[11px] text-zinc-400 font-medium mt-0.5">درصد پاسخ‌های هوش مصنوعی از کل تعاملات</p>
      </div>

      <div className="relative flex flex-col items-center justify-center" style={{ height: 210 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={gaugeData}
              cx="50%"
              cy="72%"
              startAngle={180}
              endAngle={0}
              innerRadius="52%"
              outerRadius="74%"
              paddingAngle={2}
              dataKey="value"
              strokeWidth={0}
            >
              {gaugeData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.color}
                  className={i === 1 ? "dark:fill-zinc-700" : ""}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute flex flex-col items-center" style={{ bottom: "12%" }}>
          <span
            className="text-3xl font-black text-zinc-800 dark:text-white"
            style={{ fontFamily: "Tahoma, sans-serif", lineHeight: 1 }}
          >
            {automationPct}%
          </span>
          <span
            className="text-xs font-black mt-1.5 px-3 py-0.5 rounded-full text-white"
            style={{ backgroundColor: badgeColor, fontFamily: "Tahoma" }}
          >
            {badgeLabel}
          </span>
        </div>
      </div>

      <div className="flex justify-between items-center pt-1 border-t border-zinc-100 dark:border-zinc-700/50 shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#5c6cff] shrink-0" />
          <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400" style={{ fontFamily: "Tahoma" }}>
            هوش مصنوعی: {ai.toLocaleString("en-US")}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#bd40d6] shrink-0" />
          <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400" style={{ fontFamily: "Tahoma" }}>
            هوشمند: {smart.toLocaleString("en-US")}
          </span>
        </div>
      </div>
    </div>
  );
}