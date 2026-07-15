import { useState, useRef } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/login";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "宝宝记 - 登录/注册" },
    { name: "description", content: "记录宝宝的每一份成长，登录开始你的专属旅程" },
  ];
}

export default function Login() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleGetCode = () => {
    if (countdown > 0) return;
    let count = 60;
    setCountdown(count);
    timerRef.current = setInterval(() => {
      count--;
      setCountdown(count);
      if (count <= 0) {
        clearInterval(timerRef.current!);
        setCountdown(0);
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col font-body-md text-on-background bg-surface selection:bg-primary-fixed">
      {/* Ambient blobs */}
      <div className="fixed top-[-10%] right-[-10%] w-64 h-64 bg-primary-container/10 rounded-full blur-3xl -z-10 animate-pulse pointer-events-none" />
      <div className="fixed bottom-[10%] left-[-15%] w-80 h-80 bg-butter-glow/30 rounded-full blur-3xl -z-10 animate-pulse pointer-events-none" style={{ animationDelay: "1s" }} />

      {/* Top Navigation */}
      <header className="flex items-center justify-between px-[20px] w-full h-14 bg-surface">
        <button className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container-low transition-colors squishy-active" aria-label="返回">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
      </header>

      <main className="flex-grow flex flex-col items-center px-[20px] pb-10">
        {/* Brand */}
        <div className="mb-12 flex flex-col items-center text-center mt-12">
          <div className="mb-8 flex items-center justify-center">
            <img
              src="https://lh3.googleusercontent.com/aida/AP1WRLtrrhV7gMmAIMtmdAlmbfTM5ixxLvIlkl3TOQr1SsbgJon_5ecE7vF74K-iikeEF5pK-fTKVC_T9nxXYW5x2BJJot3inEj6e_FnthGWyFn9yRm_yzgR63suGI1DfpuZUzA0BmxDnr4gJlarTKvkFjVpcQC3fOmKtGqDY9TnUUghAaf7IfdZbsU-RpyeiyZtGSLLY46wMLiucnYLy9krCW51Due5XhNBe6_nCX5hkWGR2FvMvJdkqM1EGDs"
              alt="宝宝记 Logo"
              className="w-32 h-32 object-contain"
            />
          </div>
          <h1 className="text-[20px] leading-7 font-semibold font-headline-md text-primary tracking-tight mb-2">宝宝记</h1>
          <p className="text-[16px] leading-6 text-text-soft">记录宝宝的每一份成长</p>
        </div>

        {/* Login Form */}
        <div className="w-full max-w-sm space-y-6">
          {/* Phone */}
          <div className="space-y-1">
            <label className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-sage-deep px-4 uppercase block">手机号码</label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-on-surface-variant text-[14px] leading-5">+86</span>
              <input
                className="w-full h-14 pl-14 pr-4 bg-surface-container-low border-none rounded-2xl focus:outline-none focus:ring-1 focus:ring-primary transition-all text-[14px] leading-5 text-on-surface placeholder:text-outline-variant"
                placeholder="请输入手机号"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={11}
              />
            </div>
          </div>

          {/* Verification Code */}
          <div className="space-y-1">
            <label className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-sage-deep px-4 uppercase block">验证码</label>
            <div className="flex gap-[12px]">
              <div className="relative flex-grow">
                <input
                  className="w-full h-14 px-4 bg-surface-container-low border-none rounded-2xl focus:outline-none focus:ring-1 focus:ring-primary transition-all text-[14px] leading-5 text-on-surface placeholder:text-outline-variant"
                  placeholder="请输入验证码"
                  type="number"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
              <button
                className={`h-14 px-6 bg-butter-glow text-sage-deep text-[12px] leading-4 font-semibold tracking-[0.05em] rounded-2xl squishy-active hover:opacity-90 whitespace-nowrap transition-all border border-primary-fixed ${countdown > 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                onClick={handleGetCode}
                disabled={countdown > 0}
              >
                {countdown > 0 ? `${countdown}s 后重试` : "获取验证码"}
              </button>
            </div>
          </div>

          {/* Login CTA */}
          <div className="pt-4">
            <button className="w-full h-14 bg-primary text-on-primary text-[20px] leading-7 font-semibold rounded-2xl soft-shadow squishy-active hover:bg-on-primary-fixed-variant transition-all flex items-center justify-center gap-2">
              <span>开启记录</span>
              <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
            </button>
          </div>

          {/* Or register new baby */}
          {/* <div className="text-center">
            <Link to="/baby/new" className="text-[14px] leading-5 text-primary hover:underline">
              还没有账号？创建宝宝档案 →
            </Link>
          </div> */}
        </div>
      </main>

      {/* Footer: Privacy */}
      <footer className="mt-auto px-[20px] py-8 flex items-start gap-3 justify-center">
        <label className="relative flex items-center cursor-pointer flex-shrink-0">
          <input
            className="peer sr-only"
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          <div className="w-5 h-5 border-2 border-primary-container rounded-lg peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center">
            <span className="material-symbols-outlined text-[14px] text-on-primary scale-0 peer-checked:scale-100 transition-transform">check</span>
          </div>
        </label>
        <p className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-text-soft leading-tight max-w-[280px]">
          已阅读并同意{" "}
          <a className="text-primary font-bold" href="#">《用户协议》</a>
          {" "}与{" "}
          <a className="text-primary font-bold" href="#">《隐私政策》</a>
          。我们将严格守护您的宝宝成长数据。
        </p>
      </footer>
    </div>
  );
}
