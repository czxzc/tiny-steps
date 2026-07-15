import { Link } from "react-router";
import BottomNav from "@/components/bottom-nav";
import type { Route } from "./+types/timeline";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "时光轴 - 宝宝记" },
    { name: "description", content: "宝宝的成长时光轴，记录每一个珍贵瞬间" },
  ];
}

export default function Timeline() {
  return (
    <div className="bg-background text-on-background min-h-screen font-body-md">
      {/* Top App Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-surface flex items-center justify-between px-container-padding h-14 w-full">
        <Link to="/" className="w-10 flex items-center justify-start text-primary active-scale" aria-label="返回">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <h1 className="font-headline-md text-headline-md-mobile text-primary flex-1 text-center">时光轴</h1>
        <div className="w-10 flex items-center justify-end">
          {/* <button className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant active-scale" aria-label="搜索">
            <span className="material-symbols-outlined text-[20px]">search</span>
          </button> */}
        </div>
      </header>

      <main className="pt-20 pb-28 px-[20px] max-w-lg mx-auto">
        {/* FAB */}
        <button
          className="fixed bottom-24 right-6 w-14 h-14 bg-primary text-on-primary rounded-2xl shadow-[0_8px_24px_rgba(74,100,88,0.3)] flex items-center justify-center z-40 squishy-active"
          aria-label="添加记录"
        >
          <span className="material-symbols-outlined text-[28px]">add</span>
        </button>

        <div className="space-y-8 relative">
          {/* Date: Today */}
          <div className="flex items-center space-x-3 mb-4">
            <div className="px-3 py-1 bg-primary-fixed text-on-primary-fixed-variant rounded-full text-[12px] leading-4 font-semibold tracking-[0.05em]">
              今天
            </div>
            <span className="text-text-soft text-[14px] leading-5">2023年10月24日</span>
          </div>

          {/* Journal Card with Image */}
          <div className="timeline-item relative pl-8">
            <div className="timeline-line" />
            <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-primary-container flex items-center justify-center z-10">
              <span className="material-symbols-outlined text-[14px] text-on-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>
                auto_awesome
              </span>
            </div>
            <Link
              to="/record/1"
              className="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_8px_24px_rgba(152,180,166,0.08)] border border-surface-container/50 space-y-3 block active-scale"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-sage-deep">记录 • 6个月12天</span>
                  <h3 className="font-headline-md text-on-surface">第一次尝试辅食：胡萝卜泥</h3>
                </div>
                <div className="bg-coral-warm text-white px-2 py-0.5 rounded-lg flex items-center space-x-1 animate-pulse">
                  <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="font-label-caps text-[10px]">第一次</span>
                </div>
              </div>
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-surface-container">
                <img
                  className="w-full h-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuC4G3KfQ76vDUgHcG3GWWsHHnxdAsOeYaimg9WiOo7lBXHSgvCPRbC-36_XvAeh2NwaasJ9DjsITvVFVURljFNfqdV0mLgtdix1iv0Q01I8_e4fEvPtuEVScvfSnTxX1G3av7jU5DNvUfXKa_S6PwZjOBqXV0oQcj1kgDfKJhzDScv2QyR492_geKwx_Srb8wryxBGbpIe-gcfC4j9mOQekAWBrZdFa0V6u3zt2hT_p83PeuMaQFwJ0"
                  alt="宝宝第一次吃辅食"
                />
              </div>
              <p className="text-on-surface-variant text-[14px] leading-5 line-clamp-2">
                宝宝对这种新味道感到非常惊喜，虽然弄得满脸都是，但吃得很开心。今天是一个值得纪念的里程碑！
              </p>
            </Link>
          </div>

          {/* Growth Data Card */}
          <div className="timeline-item relative pl-8">
            <div className="timeline-line" />
            <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-butter-glow flex items-center justify-center z-10 border border-tertiary-container/20">
              <span className="material-symbols-outlined text-[14px] text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>monitoring</span>
            </div>
            <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_8px_24px_rgba(152,180,166,0.08)] border border-surface-container/50">
              <div className="flex justify-between items-center mb-3">
                <div className="flex flex-col">
                  <span className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-text-soft">体格发育 • 昨天 10:30</span>
                  <h3 className="text-[18px] leading-6 font-semibold font-headline-md text-on-surface">身高体重数据</h3>
                </div>
                <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-[20px]">straighten</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-surface-container-low rounded-xl p-3 flex items-center space-x-3 border border-outline-variant/10">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-primary flex-shrink-0">
                    <span className="material-symbols-outlined">height</span>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.05em] text-text-soft uppercase">身高</p>
                    <p className="text-[20px] leading-7 font-semibold font-headline-md text-on-surface">68.0 <span className="text-xs font-normal">cm</span></p>
                  </div>
                </div>
                <div className="bg-surface-container-low rounded-xl p-3 flex items-center space-x-3 border border-outline-variant/10">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-coral-warm flex-shrink-0">
                    <span className="material-symbols-outlined">weight</span>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.05em] text-text-soft uppercase">体重</p>
                    <p className="text-[20px] leading-7 font-semibold font-headline-md text-on-surface">8.1 <span className="text-xs font-normal">kg</span></p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Date: Last Week */}
          <div className="flex items-center space-x-3 pt-4 mb-4">
            <div className="px-3 py-1 bg-surface-container-high text-on-surface-variant rounded-full text-[12px] leading-4 font-semibold tracking-[0.05em]">
              上周
            </div>
            <span className="text-text-soft text-[14px] leading-5">2023年10月15日</span>
          </div>

          {/* Vaccine Card */}
          <div className="timeline-item relative pl-8">
            <div className="timeline-line" />
            <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-secondary-fixed flex items-center justify-center z-10">
              <span className="material-symbols-outlined text-[14px] text-on-secondary-fixed" style={{ fontVariationSettings: "'FILL' 1" }}>vaccines</span>
            </div>
            <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_8px_24px_rgba(152,180,166,0.08)] border border-secondary-fixed/30 flex items-start space-x-4">
              <div className="flex-1 space-y-1">
                <span className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-secondary">医疗健康 • 6个月0天</span>
                <h3 className="font-headline-md text-on-surface">BCG 卡介苗接种</h3>
                <div className="flex items-center space-x-2 text-text-soft text-[13px] mt-2">
                  <span className="material-symbols-outlined text-[16px]">location_on</span>
                  <span>市妇幼保健院 • 2号诊室</span>
                </div>
              </div>
              <div className="bg-secondary-fixed-dim/20 p-3 rounded-2xl flex-shrink-0">
                <span className="material-symbols-outlined text-secondary text-[32px]">medical_services</span>
              </div>
            </div>
          </div>

          {/* Simple Journal Card */}
          <div className="timeline-item relative pl-8 pb-10">
            <div className="timeline-line" />
            <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-primary-fixed flex items-center justify-center z-10">
              <span className="material-symbols-outlined text-[14px] text-on-primary-fixed-variant" style={{ fontVariationSettings: "'FILL' 1" }}>edit_note</span>
            </div>
            <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_8px_24px_rgba(152,180,166,0.08)] border border-surface-container/50">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-sage-deep">记录 • 5个月28天</span>
                <span className="text-[12px] text-text-soft">下午 2:15</span>
              </div>
              <h3 className="font-headline-md text-on-surface mb-2">午睡后的小情绪</h3>
              <p className="text-on-surface-variant text-[14px] leading-5">
                今天睡午觉醒来特别爱撒娇，一定要妈妈抱着才行。小小的手抓着衣角的样子太治愈了。
              </p>
            </div>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
