import { Link } from "react-router";
import BottomNav from "@/components/bottom-nav";
import type { Route } from "./+types/_index";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "宝宝记 - 首页" },
    { name: "description", content: "记录宝宝的每一份成长" },
  ];
}

export default function Home() {
  return (
    <div className="bg-surface text-on-surface font-body-md min-h-screen pb-24 overflow-x-hidden">
      {/* Top App Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface/80 backdrop-blur-md flex items-center justify-between px-[20px] h-14 w-full">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
            child_care
          </span>
          <h1 className="font-headline-md text-[20px] leading-7 font-semibold text-primary">宝宝记</h1>
        </div>
        {/* <div className="flex items-center gap-4">
          <button className="squishy-active p-2 rounded-full hover:bg-surface-container-low transition-colors" aria-label="通知">
            <span className="material-symbols-outlined text-on-surface-variant">notifications</span>
          </button>
          <button className="squishy-active p-2 rounded-full hover:bg-surface-container-low transition-colors" aria-label="设置">
            <span className="material-symbols-outlined text-on-surface-variant">settings</span>
          </button>
        </div> */}
      </header>

      <main className="mt-14 px-[20px] space-y-8 pt-4">
        {/* Baby Profile & Age Section */}
        <section className="relative overflow-hidden rounded-[32px] bg-primary-container/10 p-6 flex flex-col items-center text-center">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-butter-glow/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-primary-fixed-dim/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full border-4 border-white shadow-xl overflow-hidden ring-4 ring-primary/5">
              <img
                className="w-full h-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuD3TVQgpdVEnyWK2BgFuaxKN8EzMd7-VOXNRG7yzne6AaU3donGFnmDTek4kUHiW7UMtb-pu_4oqjfytTGDWnljCXGY5l28-nQGQLFpJzZWKuJAOXT62KpKB2zVXud6P-ygqY8AZwIuv_fGgPz_cR68tSaPgGc_FTFEU3SY2J1nR2QdHN5VP-XP08oAH2AVmUsTewM8_VXRLeeqr7kCVokk9kqyPTHgP4HaAX7WrocVpPSR4AcpkRgy"
                alt="宝宝头像"
              />
            </div>
            <div className="absolute bottom-0 right-0 bg-coral-warm text-white w-7 h-7 rounded-full flex items-center justify-center border-2 border-white shadow-md">
              <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1", fontSize: '14px' }}>
                favorite
              </span>
            </div>
          </div>
          <h2 className="font-headline-lg text-[20px] leading-7 font-semibold text-on-surface mb-1">小奶豆</h2>
          <div className="flex flex-col items-center">
            <span className="font-age-display-mobile text-[28px] leading-9 font-bold text-sage-deep tracking-tight">6个月12天</span>
            <span className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-text-soft mt-1">出生日期: 2023年08月15日</span>
          </div>
        </section>

        {/* Primary CTA */}
        <section>
          <Link
            to="/record/new"
            className="squishy-active w-full bg-primary text-on-primary py-5 rounded-[24px] shadow-[0_8px_24px_rgba(74,100,88,0.15)] flex items-center justify-center gap-3 transition-all"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>add_circle</span>
            <span className="font-headline-md text-[20px] leading-7 font-semibold">写成长记录</span>
          </Link>
        </section>

        {/* Quick Shortcuts */}
        <section className="grid grid-cols-3 gap-[12px]">
          <Link to="/timeline" className="squishy-active bg-white p-4 rounded-[20px] flex flex-col items-center justify-center shadow-[0_4px_12px_rgba(152,180,166,0.08)] cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary mb-2">
              <span className="material-symbols-outlined">timeline</span>
            </div>
            <span className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-on-surface-variant">时光轴</span>
          </Link>
          <Link to="/growth" className="squishy-active bg-white p-4 rounded-[20px] flex flex-col items-center justify-center shadow-[0_4px_12px_rgba(152,180,166,0.08)] cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-butter-glow flex items-center justify-center text-tertiary mb-2">
              <span className="material-symbols-outlined">monitoring</span>
            </div>
            <span className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-on-surface-variant">成长曲线</span>
          </Link>
          <Link to="/vaccines" className="squishy-active bg-white p-4 rounded-[20px] flex flex-col items-center justify-center shadow-[0_4px_12px_rgba(152,180,166,0.08)] cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-secondary mb-2">
              <span className="material-symbols-outlined">vaccines</span>
            </div>
            <span className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-on-surface-variant">疫苗记录</span>
          </Link>
        </section>

        {/* Recent Record Card */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-headline-md text-[20px] leading-7 font-semibold text-on-surface">最近动态</h3>
            <Link to="/timeline" className="text-primary text-[12px] leading-4 font-semibold tracking-[0.05em] flex items-center">
              查看全部 <span className="material-symbols-outlined text-[16px] ml-1">chevron_right</span>
            </Link>
          </div>
          <div className="bg-white rounded-[28px] overflow-hidden shadow-[0_8px_24px_rgba(152,180,166,0.12)] border border-surface-container">
            <div className="h-56 w-full relative">
              <img
                className="w-full h-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB54IALZpEYMvrOnR5Rst_4re2QtdHZaFtxaa-K9mnMPh9j55oEWWmgarC6JO31uhMY9L18yVRaD9OKdMdLsy56JrxyWh_3bONRJp7LltU-UC5WBIe57vRqCEk9hzcWf3WVnZcLUABTvKAmoVyO9UUJFZd1AWgmA5jRRslkEw-YGR-3anXwn3-02WUDbzdP3j-4ERuFreXc8IQcurXmCeyr7nBwieflL8OTjFLzLs1Mmfi9VWp-ifDK"
                alt="宝宝记录照片"
              />
              <div className="absolute top-4 left-4">
                <span className="bg-white/90 backdrop-blur-md text-sage-deep px-3 py-1 rounded-full text-[12px] leading-4 font-semibold tracking-[0.05em] shadow-sm">
                  今天 09:45
                </span>
              </div>
            </div>
            <div className="p-5 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-coral-warm flex-shrink-0" />
                <p className="text-[14px] leading-5 text-on-surface-variant line-clamp-2 leading-relaxed">
                  今天第一次成功抓住了自己的小脚丫！那个惊讶的小表情真的太可爱了，妈妈赶紧记录下来。宝宝已经开始对周围的一切都充满好奇了。
                </p>
              </div>
              <div className="pt-2 flex items-center gap-4 text-text-soft">
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[18px]">favorite</span>
                  <span className="text-xs">12</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[18px]">chat_bubble</span>
                  <span className="text-xs">3</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Summary Stats */}
        <section className="grid grid-cols-2 gap-4 pb-4">
          <div className="bg-surface-container-low p-5 rounded-[24px] flex flex-col gap-1">
            <span className="text-text-soft text-[12px] leading-4 font-semibold tracking-[0.05em]">上次体重</span>
            <span className="font-headline-lg text-[20px] leading-7 font-semibold text-on-surface">
              8.2 <small className="text-base font-normal">kg</small>
            </span>
            <span className="text-sage-deep text-xs mt-1">↑ 比上月增长 0.5kg</span>
          </div>
          <div className="bg-surface-container-low p-5 rounded-[24px] flex flex-col gap-1">
            <span className="text-text-soft text-[12px] leading-4 font-semibold tracking-[0.05em]">上次身高</span>
            <span className="font-headline-lg text-[20px] leading-7 font-semibold text-on-surface">
              68.5 <small className="text-base font-normal">cm</small>
            </span>
            <span className="text-sage-deep text-xs mt-1">↑ 比上月增长 1.2cm</span>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
