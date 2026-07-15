import { useState } from "react";
import { Link } from "react-router";
import BottomNav from "@/components/bottom-nav";
import type { Route } from "./+types/growth";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "成长记录 - 宝宝记" },
    { name: "description", content: "查看宝宝的身高体重成长趋势" },
  ];
}

const heightData = [
  { month: "3月", value: 60, offset: 10 },
  { month: "4月", value: 62, offset: 25 },
  { month: "5月", value: 65, offset: 45 },
  { month: "6月", value: 67, offset: 60 },
  { month: "7月", value: 70, offset: 75 },
  { month: "8月", value: 72.5, offset: 95, current: true },
];

const weightData = [
  { month: "3月", value: 5.9, offset: 15 },
  { month: "4月", value: 6.8, offset: 30 },
  { month: "5月", value: 7.5, offset: 35 },
  { month: "6月", value: 8.0, offset: 50 },
  { month: "7月", value: 8.8, offset: 65 },
  { month: "8月", value: 9.2, offset: 80, current: true },
];

const historyItems = [
  {
    label: "8月龄测量",
    date: "2023年10月15日",
    height: "72.5",
    weight: "9.2",
    note: "体检正常",
    active: true,
  },
  {
    label: "7月龄测量",
    date: "2023年09月15日",
    height: "71.3",
    weight: "8.8",
    active: false,
  },
  {
    label: "6月龄测量",
    date: "2023年08月15日",
    height: "70.1",
    weight: "8.5",
    active: false,
  },
];

export default function Growth() {
  const [period, setPeriod] = useState<"half" | "year">("half");

  return (
    <>
      {/* Top App Bar */}
      <header className="bg-surface sticky top-0 z-50 flex items-center justify-between px-container-padding w-full h-14">
        <Link to="/" className="w-10 flex items-center justify-start active-scale text-primary" aria-label="返回">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <h1 className="font-headline-md text-headline-md-mobile text-primary flex-1 text-center">成长记录</h1>
        <div className="w-10" /> {/* Spacer for centering */}
      </header>

      <main className="flex-1 pb-24 overflow-y-auto hide-scrollbar">
        {/* Summary Dashboard (Bento Style) */}
        <section className="px-container-padding mt-4 grid grid-cols-2 gap-card-gap">
          <div className="col-span-2 bg-surface-container-lowest p-5 rounded-[24px] smooth-shadow border border-white/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-primary-fixed flex items-center justify-center">
                  <img
                    className="w-full h-full object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDK-9Grs78olCwQnYLd5jIyMmiz3tD56aRuFa9zIFi2BLXnTkh9O7PV6DQATTxZ1hrmkwKr1WtFHQ1Qq11ulc883r1h-g-No1W8qjwM2z0-zFHs-qBzx2nQ3fSrEpdO6KnggKgq9XdrnPI69906n3VIlsGWmhvtmY5vFQBLgtnQBJgWUII5MV5sfWEMsKwj6EaGBFntIvfBlD9f1cTcJPmiv4clT--z2fpnmcBpGIXm1XPEx0Z3hQ8s"
                    alt="宝宝头像"
                  />
                </div>
                <div>
                  <p className="font-label-caps text-label-caps text-text-soft">当前状态</p>
                  <p className="font-headline-md text-headline-md-mobile text-on-surface">宝宝 (8个月12天)</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-butter-glow text-on-tertiary-container rounded-full font-label-caps text-[10px]">
                成长稳定
              </span>
            </div>
          </div>

          {/* Height Card */}
          <div className="bg-surface-container-lowest p-5 rounded-[24px] smooth-shadow border border-white/50 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 opacity-10">
              <span className="material-symbols-outlined text-[80px]">straighten</span>
            </div>
            <p className="font-label-caps text-label-caps text-sage-deep mb-1">身高 (cm)</p>
            <div className="flex items-baseline gap-1">
              <span className="font-age-display-mobile text-age-display-mobile text-primary">72.5</span>
              <span className="font-body-md text-text-soft">较上月 +1.2</span>
            </div>
            <div className="mt-3 w-full h-1 bg-primary-fixed rounded-full overflow-hidden">
              <div className="w-3/4 h-full bg-primary transition-all duration-1000" />
            </div>
          </div>

          {/* Weight Card */}
          <div className="bg-surface-container-lowest p-5 rounded-[24px] smooth-shadow border border-white/50 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 opacity-10">
              <span className="material-symbols-outlined text-[80px]">monitor_weight</span>
            </div>
            <p className="font-label-caps text-label-caps text-secondary mb-1">体重 (kg)</p>
            <div className="flex items-baseline gap-1">
              <span className="font-age-display-mobile text-age-display-mobile text-secondary">9.2</span>
              <span className="font-body-md text-text-soft">较上月 +0.4</span>
            </div>
            <div className="mt-3 w-full h-1 bg-secondary-fixed rounded-full overflow-hidden">
              <div className="w-1/2 h-full bg-secondary transition-all duration-1000" />
            </div>
          </div>
        </section>

        {/* Growth Trend Charts */}
        <section className="mt-section-margin px-container-padding">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-headline-md text-headline-md text-on-surface">成长趋势图</h2>
            <div className="flex bg-surface-container-high rounded-full p-1">
              <button
                className={`px-4 py-1 rounded-full font-label-caps text-[10px] transition-all duration-200 ${period === "half" ? "bg-surface-container-lowest text-primary shadow-sm" : "text-text-soft"}`}
                onClick={() => setPeriod("half")}
              >
                近半年
              </button>
              <button
                className={`px-4 py-1 rounded-full font-label-caps text-[10px] transition-all duration-200 ${period === "year" ? "bg-surface-container-lowest text-primary shadow-sm" : "text-text-soft"}`}
                onClick={() => setPeriod("year")}
              >
                全年
              </button>
            </div>
          </div>

          {/* Custom SVG Charts */}
          <div className="space-y-6">
            {/* Height Chart */}
            <div className="bg-surface-container-lowest p-6 rounded-[28px] smooth-shadow border border-white/50">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="font-label-caps text-label-caps text-on-surface">身高曲线 (cm)</span>
                </div>
                <span className="font-body-md text-text-soft">标准区间: 68 - 75</span>
              </div>
              <div className="relative w-full h-40 flex items-end justify-between px-2">
                {/* Chart Grid Lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  <div className="w-full border-t border-dashed border-outline-variant/30" />
                  <div className="w-full border-t border-dashed border-outline-variant/30" />
                  <div className="w-full border-t border-dashed border-outline-variant/30" />
                </div>
                {/* SVG line */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="gradient-primary" x1="0" x2="1" y1="0" y2="0">
                      <stop offset="0%" stopColor="#b0cdbe" />
                      <stop offset="100%" stopColor="#4a6458" />
                    </linearGradient>
                  </defs>
                  <path d="M 20 130 Q 80 115 140 95 T 260 55 T 380 15" fill="none" stroke="url(#gradient-primary)" strokeLinecap="round" strokeWidth="3" />
                </svg>
                {/* Dots */}
                <div className="relative w-full h-full flex items-end justify-between z-10">
                  {heightData.map((d) => (
                    <div key={d.month} className="flex flex-col items-center gap-2">
                      <div
                        className={`rounded-full bg-primary chart-dot transition-all hover:scale-150 ${d.current ? "w-3.5 h-3.5 border-4 border-primary-fixed" : "w-2.5 h-2.5"}`}
                        style={{ marginBottom: `${d.offset}px` }}
                      />
                      <span className={`font-label-caps text-[10px] ${d.current ? "text-primary font-bold" : "text-text-soft"}`}>{d.month}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Weight Chart */}
            <div className="bg-surface-container-lowest p-6 rounded-[28px] smooth-shadow border border-white/50">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-coral-warm" />
                  <span className="font-label-caps text-label-caps text-on-surface">体重曲线 (kg)</span>
                </div>
                <span className="font-body-md text-text-soft">标准区间: 8.1 - 10.5</span>
              </div>
              <div className="relative w-full h-40 flex items-end justify-between px-2">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  <div className="w-full border-t border-dashed border-outline-variant/30" />
                  <div className="w-full border-t border-dashed border-outline-variant/30" />
                  <div className="w-full border-t border-dashed border-outline-variant/30" />
                </div>
                <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="gradient-secondary" x1="0" x2="1" y1="0" y2="0">
                      <stop offset="0%" stopColor="#ffdad4" />
                      <stop offset="100%" stopColor="#E88D7D" />
                    </linearGradient>
                  </defs>
                  <path d="M 20 125 Q 80 110 140 105 T 260 70 T 380 35" fill="none" stroke="url(#gradient-secondary)" strokeLinecap="round" strokeWidth="3" />
                </svg>
                <div className="relative w-full h-full flex items-end justify-between z-10">
                  {weightData.map((d) => (
                    <div key={d.month} className="flex flex-col items-center gap-2">
                      <div
                        className={`rounded-full bg-coral-warm chart-dot transition-all hover:scale-150 ${d.current ? "w-3.5 h-3.5 border-4 border-secondary-fixed" : "w-2.5 h-2.5"}`}
                        style={{ marginBottom: `${d.offset}px` }}
                      />
                      <span className={`font-label-caps text-[10px] ${d.current ? "text-secondary font-bold" : "text-text-soft"}`}>{d.month}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Measurement History */}
        <section className="mt-section-margin px-container-padding pb-8">
          <h2 className="font-headline-md text-headline-md text-on-surface mb-4">历史记录</h2>
          <div className="space-y-3">
            {historyItems.map((item, index) => (
              <div key={index} className="flex items-start gap-4 group">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full mt-2 ${item.active ? "bg-primary" : "bg-outline-variant"}`} />
                  {index < historyItems.length - 1 && (
                    <div className="w-0.5 h-16 bg-primary-fixed" />
                  )}
                </div>
                <div className={`flex-1 bg-surface-container-lowest p-4 rounded-2xl smooth-shadow border border-white/50 active:scale-[0.98] transition-transform ${!item.active ? "opacity-80" : ""}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-headline-md text-body-lg text-on-surface">{item.label}</p>
                      <p className="font-body-md text-text-soft">{item.date}</p>
                    </div>
                    <span className="material-symbols-outlined text-text-soft text-sm">chevron_right</span>
                  </div>
                  <div className="flex gap-6 mt-3">
                    <div className="flex flex-col">
                      <span className={`font-label-caps text-[10px] ${item.active ? "text-sage-deep" : "text-text-soft"}`}>身高</span>
                      <span className={`font-headline-md ${item.active ? "text-primary" : "text-on-surface-variant"}`}>
                        {item.height}<small className="text-[10px] ml-0.5">cm</small>
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className={`font-label-caps text-[10px] ${item.active ? "text-secondary" : "text-text-soft"}`}>体重</span>
                      <span className={`font-headline-md ${item.active ? "text-secondary" : "text-on-surface-variant"}`}>
                        {item.weight}<small className="text-[10px] ml-0.5">kg</small>
                      </span>
                    </div>
                    {item.note && (
                      <div className="flex flex-col">
                        <span className="font-label-caps text-[10px] text-text-soft">备注</span>
                        <span className="font-body-md text-on-surface-variant">{item.note}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-3 rounded-2xl border border-dashed border-primary-container text-primary font-label-caps hover:bg-primary-fixed/20 transition-colors">
            查看完整历史
          </button>
        </section>
      </main>

      {/* FAB */}
      <Link
        to="/record/new"
        className="fixed bottom-24 right-6 w-14 h-14 bg-primary text-on-primary rounded-[20px] shadow-lg flex items-center justify-center active:scale-90 transition-all duration-200 z-[60]"
        aria-label="添加记录"
      >
        <span className="material-symbols-outlined text-3xl">add</span>
      </Link>

      <BottomNav />
    </>
  );
}
