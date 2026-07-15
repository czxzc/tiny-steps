import { useState } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/baby.new";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "创建宝宝档案 - 宝宝记" },
    { name: "description", content: "为你的宝宝创建专属成长档案" },
  ];
}

export default function BabyNew() {
  const [gender, setGender] = useState<"boy" | "girl" | null>(null);

  return (
    <div className="bg-background min-h-screen flex flex-col items-center">
      {/* Background blobs */}
      <div className="fixed top-20 -left-20 w-64 h-64 bg-butter-glow/30 rounded-full blur-[100px] -z-10 pointer-events-none" />
      <div className="fixed bottom-40 -right-20 w-64 h-64 bg-primary-container/20 rounded-full blur-[100px] -z-10 pointer-events-none" />

      {/* Top App Bar */}
      <header className="bg-surface sticky top-0 z-40 w-full h-14 flex items-center justify-between px-[20px]">
        <button className="squishy-active p-2 rounded-full hover:bg-surface-container-low transition-colors" aria-label="返回">
          <span className="material-symbols-outlined text-primary">arrow_back</span>
        </button>
        <h1 className="text-[18px] leading-6 font-semibold font-headline-md text-primary">创建宝宝档案</h1>
        <div className="w-10" />
      </header>

      <main className="w-full max-w-md px-[20px] pt-8 pb-16 flex flex-col items-center gap-[16px]">
        {/* Welcome */}
        <div className="mb-4 text-center">
          <p className="text-[14px] leading-5 text-text-soft mb-2">记录成长的每一刻，从这里开始</p>
        </div>

        {/* Avatar Upload */}
        <div className="relative group">
          <div className="w-32 h-32 rounded-full bg-surface-container-high flex items-center justify-center border-4 border-white soft-shadow cursor-pointer overflow-hidden transition-all hover:ring-2 hover:ring-primary-container">
            <div className="flex flex-col items-center gap-1">
              <span className="material-symbols-outlined text-sage-deep scale-125">photo_camera</span>
              <span className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-sage-deep">添加照片</span>
            </div>
          </div>
          <div className="absolute bottom-0 right-0 bg-primary w-10 h-10 rounded-full flex items-center justify-center border-4 border-background text-white shadow-sm">
            <span className="material-symbols-outlined text-[18px]">add</span>
          </div>
        </div>

        {/* Form */}
        <section className="w-full mt-6 space-y-6">
          {/* Nickname */}
          <div className="space-y-2">
            <label className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-primary px-1 block">宝宝昵称</label>
            <div className="bg-surface-container-lowest rounded-xl p-4 soft-shadow focus-within:ring-1 focus-within:ring-primary transition-all">
              <input
                className="w-full bg-transparent border-none p-0 focus:outline-none focus:ring-0 text-[16px] leading-6 text-on-surface placeholder:text-text-soft"
                placeholder="给宝宝起个好听的名字"
                type="text"
              />
            </div>
          </div>

          {/* Gender */}
          <div className="space-y-2">
            <label className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-primary px-1 block">性别</label>
            <div className="flex gap-4">
              <button
                id="gender-boy"
                className={`flex-1 flex items-center justify-center gap-2 py-4 bg-surface-container-lowest rounded-xl soft-shadow border-2 transition-all squishy-active ${gender === "boy" ? "border-primary bg-primary-fixed" : "border-transparent"}`}
                onClick={() => setGender("boy")}
              >
                <span className="material-symbols-outlined text-primary">child_care</span>
                <span className="text-[14px] leading-5 text-on-surface">小王子</span>
              </button>
              <button
                id="gender-girl"
                className={`flex-1 flex items-center justify-center gap-2 py-4 bg-surface-container-lowest rounded-xl soft-shadow border-2 transition-all squishy-active ${gender === "girl" ? "border-secondary-container bg-secondary-fixed" : "border-transparent"}`}
                onClick={() => setGender("girl")}
              >
                <span className="material-symbols-outlined text-coral-warm">face_3</span>
                <span className="text-[14px] leading-5 text-on-surface">小公主</span>
              </button>
            </div>
          </div>

          {/* Birthday */}
          <div className="space-y-2">
            <label className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-primary px-1 block">出生日期</label>
            <div className="bg-surface-container-lowest rounded-xl p-4 soft-shadow flex items-center justify-between group cursor-pointer hover:bg-surface-container-low transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-sage-deep">calendar_today</span>
                <input
                  className="bg-transparent border-none p-0 focus:outline-none focus:ring-0 text-[16px] leading-6 text-on-surface cursor-pointer"
                  type="date"
                />
              </div>
              <span className="material-symbols-outlined text-text-soft">chevron_right</span>
            </div>
            <p className="text-[10px] text-text-soft px-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">info</span>
              用于计算宝宝月龄
            </p>
          </div>
        </section>

        {/* Decorative dotted divider */}
        <div className="w-full flex justify-center py-4">
          <div className="w-1/2 h-px opacity-30" style={{
            backgroundImage: "radial-gradient(circle, #98b4a6 1px, transparent 1px)",
            backgroundSize: "8px 8px",
          }} />
        </div>
      </main>

      {/* Bottom Action */}
      <div className="fixed bottom-0 w-full max-w-md p-[20px] bg-background/80 backdrop-blur-md">
        <Link
          to="/"
          className="w-full bg-primary hover:bg-sage-deep text-white py-4 rounded-full text-[20px] leading-7 font-semibold squishy-active transition-all soft-shadow flex items-center justify-center"
        >
          完成创建
        </Link>
      </div>
    </div>
  );
}
