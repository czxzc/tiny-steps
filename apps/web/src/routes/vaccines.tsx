import { Link } from "react-router";
import BottomNav from "@/components/bottom-nav";
import type { Route } from "./+types/vaccines";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "疫苗接种记录 - 宝宝记" },
    { name: "description", content: "宝宝的疫苗接种时间轴与进度" },
  ];
}

const vaccineRecords = [
  {
    name: "乙肝疫苗 (第三剂)",
    date: "2023年10月15日",
    location: "朝阳区妇幼保健院",
    status: "done" as const,
  },
  {
    name: "五联疫苗 (第二剂)",
    date: "2023年09月12日",
    location: "朝阳区妇幼保健院",
    status: "done" as const,
  },
  {
    name: "麻腮风疫苗 (第一剂)",
    date: "预计 2024年03月",
    location: "",
    status: "pending" as const,
  },
];

export default function Vaccines() {
  return (
    <>
      {/* Top AppBar */}
      <header className="fixed top-0 w-full h-14 flex items-center justify-between px-container-padding bg-surface z-50">
        <Link to="/" className="w-10 flex items-center justify-start active-scale text-primary" aria-label="返回">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <h1 className="font-headline-md text-headline-md-mobile text-primary flex-1 text-center">疫苗接种记录</h1>
        <div className="w-10 flex items-center justify-end">
          <button className="active-scale p-2 bg-surface-container-low rounded-full" aria-label="搜索">
            <span className="material-symbols-outlined text-primary">search</span>
          </button>
        </div>
      </header>

      <main className="pt-20 pb-32 px-container-padding">
        {/* Summary Card */}
        <section className="mb-section-margin">
          <div className="bg-primary-container p-6 rounded-3xl shadow-[0_8px_24px_rgba(152,180,166,0.12)] relative overflow-hidden">
            <div className="relative z-10">
              <p className="font-label-caps text-label-caps text-on-primary-fixed-variant mb-1">接种进度</p>
              <div className="flex items-end gap-2 mb-4">
                <span className="font-age-display-mobile text-age-display-mobile text-on-primary-container">12</span>
                <span className="font-body-lg text-body-lg text-on-primary-container opacity-80 pb-1">/ 24 剂次</span>
              </div>
              <div className="w-full h-2 bg-white/30 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full transition-all duration-1000" style={{ width: "50%" }} />
              </div>
            </div>
            {/* Background decoration */}
            <span className="material-symbols-outlined absolute -right-4 -bottom-4 text-white/10 text-[120px] pointer-events-none">
              vaccines
            </span>
          </div>
        </section>

        {/* Timeline Section */}
        <section className="space-y-6">
          <h2 className="font-headline-md text-headline-md-mobile text-on-surface mb-stack-gap">接种时间轴</h2>

          {vaccineRecords.map((record, index) => (
            <div key={index} className={`timeline-item relative ${index < vaccineRecords.length - 1 ? "timeline-line-vaccine" : ""}`}>
              <div className="flex gap-4">
                {/* Node */}
                {record.status === "done" ? (
                  <div className="relative z-10 w-6 h-6 rounded-full bg-sage-deep border-4 border-white flex items-center justify-center mt-1 flex-shrink-0">
                    <span className="material-symbols-outlined text-[12px] text-white" style={{ fontVariationSettings: "'wght' 700" }}>
                      check
                    </span>
                  </div>
                ) : (
                  <div className="relative z-10 w-6 h-6 rounded-full bg-butter-glow border-4 border-white flex items-center justify-center mt-1 flex-shrink-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                  </div>
                )}

                {/* Card */}
                {record.status === "done" ? (
                  <div className="flex-1 bg-white p-4 rounded-2xl shadow-[0_4px_12px_rgba(152,180,166,0.08)] active-scale">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-headline-md text-headline-md-mobile text-on-surface">{record.name}</h3>
                      <span className="bg-primary-fixed text-on-primary-fixed-variant px-2 py-0.5 rounded-full font-label-caps text-[10px] flex-shrink-0 ml-2">
                        已接种
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-text-soft">
                        <span className="material-symbols-outlined text-[16px]">event</span>
                        <span className="text-body-md">{record.date}</span>
                      </div>
                      {record.location && (
                        <div className="flex items-center gap-2 text-text-soft">
                          <span className="material-symbols-outlined text-[16px]">location_on</span>
                          <span className="text-body-md">{record.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 bg-white/60 border border-dashed border-outline-variant p-4 rounded-2xl active-scale">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-headline-md text-headline-md-mobile text-on-surface-variant opacity-80">{record.name}</h3>
                      <span className="bg-tertiary-fixed text-on-tertiary-fixed-variant px-2 py-0.5 rounded-full font-label-caps text-[10px] flex-shrink-0 ml-2">
                        待接种
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-text-soft opacity-60">
                        <span className="material-symbols-outlined text-[16px]">schedule</span>
                        <span className="text-body-md">{record.date}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>

        {/* Stats Grid */}
        <section className="mt-section-margin grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-3xl shadow-[0_8px_24px_rgba(152,180,166,0.06)] flex flex-col justify-center items-center text-center">
            <div className="w-10 h-10 bg-coral-warm/10 rounded-full flex items-center justify-center mb-2">
              <span className="material-symbols-outlined text-coral-warm">history</span>
            </div>
            <p className="font-label-caps text-[10px] text-text-soft">距离上次</p>
            <p className="font-headline-md text-on-surface">123 天</p>
          </div>
          <div className="bg-white p-4 rounded-3xl shadow-[0_8px_24px_rgba(152,180,166,0.06)] flex flex-col justify-center items-center text-center">
            <div className="w-10 h-10 bg-secondary-fixed-dim/20 rounded-full flex items-center justify-center mb-2">
              <span className="material-symbols-outlined text-secondary">priority_high</span>
            </div>
            <p className="font-label-caps text-[10px] text-text-soft">下次预约</p>
            <p className="font-headline-md text-on-surface">3月后</p>
          </div>
        </section>
      </main>

      {/* FAB */}
      <button className="fixed bottom-24 right-container-padding w-14 h-14 bg-primary text-white rounded-2xl shadow-[0_8px_24px_rgba(74,100,88,0.3)] flex items-center justify-center active-scale z-50" aria-label="添加接种记录">
        <span className="material-symbols-outlined text-[32px]">add</span>
      </button>

      <BottomNav />
    </>
  );
}
