import { useState } from "react";
import { Link } from "react-router";
import BottomNav from "@/components/bottom-nav";
import type { Route } from "./+types/profile";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "我的 - 宝宝记" },
    { name: "description", content: "个人资料与应用设置" },
  ];
}

const menuItems = [
  { icon: "child_care", label: "宝宝资料", bg: "bg-primary-fixed", iconColor: "text-primary" },
  { icon: "description", label: "用户协议", bg: "bg-butter-glow", iconColor: "text-tertiary" },
  { icon: "verified_user", label: "隐私政策", bg: "bg-secondary-fixed", iconColor: "text-secondary" },
  { icon: "info", label: "关于我们", bg: "bg-primary-fixed-dim", iconColor: "text-on-primary-fixed-variant" },
];

export default function Profile() {
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  return (
    <div className="bg-background text-on-surface min-h-screen flex flex-col font-body-md">
      {/* Top AppBar */}
      <header className="bg-surface sticky top-0 z-50 flex items-center justify-between px-container-padding w-full h-14">
        <Link to="/" className="w-10 flex items-center justify-start active-scale text-primary cursor-pointer" aria-label="返回">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <h1 className="font-headline-md text-headline-md-mobile text-primary flex-1 text-center">我的</h1>
        <div className="w-10 flex items-center justify-end">
          <button className="active-scale text-primary cursor-pointer" aria-label="设置">
            <span className="material-symbols-outlined">settings</span>
          </button>
        </div>
      </header>

      <main className="flex-1 px-[20px] pb-32">
        {/* User Info */}
        <section className="mt-8 mb-8 flex flex-col items-center">
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white soft-shadow">
              <img
                className="w-full h-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCXwaN78XLN5tRWOQbW0B8fEFmwt14jXaLtQz9dd8VHBxRFzKbBcQ57udWT3ASeUtPMBaAyZgMKG4iBnkVaXsJ09X03Ir24METqru0WatXwAuZ0DPz0m3RaTecSMsDZFybnrbjQSxn7aWtvmMWL_tImIzB_TOkb9kr-3A8pLL3luFNsuOPxmFeh5veWeahb6ztSGbJyOgaLTrYlLdABbTXiRL4JjYY6BdxoN8Zo_vBUhpmelWJ06x55"
                alt="用户头像"
              />
            </div>
            <div className="absolute bottom-0 right-0 bg-primary p-1.5 rounded-full border-2 border-white text-white">
              <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>edit</span>
            </div>
          </div>
          <h2 className="text-[24px] leading-8 font-semibold font-headline-lg text-on-surface mb-1">宝宝的守护者</h2>
          <p className="text-text-soft text-[14px] leading-5">138 **** 8888</p>
        </section>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-[12px] mb-8">
          <div className="bg-surface-container-lowest p-4 rounded-xl soft-shadow flex flex-col items-center">
            <span className="text-sage-deep text-[20px] leading-7 font-semibold font-headline-md">128</span>
            <span className="text-text-soft text-[12px] leading-4 font-semibold tracking-[0.05em]">成长记录</span>
          </div>
          <div className="bg-surface-container-lowest p-4 rounded-xl soft-shadow flex flex-col items-center">
            <span className="text-sage-deep text-[20px] leading-7 font-semibold font-headline-md">15</span>
            <span className="text-text-soft text-[12px] leading-4 font-semibold tracking-[0.05em]">相册回顾</span>
          </div>
        </div>

        {/* Menu Items */}
        <div className="bg-surface-container-lowest rounded-xl soft-shadow overflow-hidden">
          {menuItems.map((item, index) => (
            <button
              key={item.label}
              className={`w-full flex items-center justify-between p-5 active:scale-[0.98] transition-all hover:bg-surface-container-low ${index < menuItems.length - 1 ? "border-b border-surface-container" : ""}`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full ${item.bg} flex items-center justify-center`}>
                  <span className={`material-symbols-outlined ${item.iconColor}`}>{item.icon}</span>
                </div>
                <span className="text-[16px] leading-6 text-on-surface">{item.label}</span>
              </div>
              <span className="material-symbols-outlined text-outline-variant">chevron_right</span>
            </button>
          ))}
        </div>

        {/* Logout */}
        <div className="mt-8 px-4">
          <button
            className="w-full py-4 rounded-full border border-coral-warm text-coral-warm text-[16px] leading-7 active:scale-[0.98] transition-all hover:bg-error-container hover:border-error hover:text-error"
            onClick={() => setShowLogoutDialog(true)}
          >
            退出登录
          </button>
        </div>
      </main>

      <BottomNav />

      {/* Logout Confirmation Dialog */}
      {showLogoutDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
          <div
            className="absolute inset-0 bg-on-background/40 backdrop-blur-sm"
            onClick={() => setShowLogoutDialog(false)}
          />
          <div className="relative bg-surface-bright w-full max-w-sm rounded-3xl p-8 soft-shadow animate-in fade-in zoom-in duration-200">
            <h3 className="text-[24px] leading-8 font-semibold font-headline-lg text-center mb-4">确认退出？</h3>
            <p className="text-text-soft text-center mb-8 text-[16px] leading-6">退出登录后将无法实时记录宝宝的珍贵瞬间。</p>
            <div className="flex flex-col gap-3">
              <button
                className="w-full py-4 bg-primary text-white rounded-full text-[16px] leading-7 active:scale-[0.98] transition-transform"
                onClick={() => setShowLogoutDialog(false)}
              >
                继续使用
              </button>
              <button
                className="w-full py-4 text-coral-warm rounded-full text-[16px] leading-7 active:scale-[0.98] transition-transform"
                onClick={() => setShowLogoutDialog(false)}
              >
                退出登录
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
