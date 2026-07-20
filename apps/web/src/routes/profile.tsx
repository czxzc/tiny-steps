import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import BabySwitcher from "@/components/baby-switcher";
import BottomNav from "@/components/bottom-nav";
import CurrentBabyCard from "@/components/current-baby-card";
import { CURRENT_BABY_STORAGE_KEY } from "../lib/current-baby";
import { signOut } from "../utils/auth";
import { queryClient } from "../utils/trpc";
import type { Route } from "./+types/profile";

export function meta(_: Route.MetaArgs) {
	return [
		{ title: "我的 - 宝宝记" },
		{ name: "description", content: "个人资料与应用设置" },
	];
}

const menuItems = [
	{
		icon: "child_care",
		label: "宝宝资料",
		bg: "bg-primary-fixed",
		iconColor: "text-primary",
	},
	{
		icon: "description",
		label: "用户协议",
		bg: "bg-butter-glow",
		iconColor: "text-tertiary",
	},
	{
		icon: "verified_user",
		label: "隐私政策",
		bg: "bg-secondary-fixed",
		iconColor: "text-secondary",
	},
	{
		icon: "info",
		label: "关于我们",
		bg: "bg-primary-fixed-dim",
		iconColor: "text-on-primary-fixed-variant",
	},
];

export default function Profile() {
	const navigate = useNavigate();
	const [showLogoutDialog, setShowLogoutDialog] = useState(false);
	const [loggingOut, setLoggingOut] = useState(false);

	const handleLogout = async () => {
		if (loggingOut) return;
		setLoggingOut(true);
		try {
			const { error } = await signOut();
			if (error) {
				toast.error(error.message ?? "退出失败，请重试");
				return;
			}
			// 清掉上一账号的缓存与当前宝宝选择，避免换账号后短暂串号
			queryClient.clear();
			localStorage.removeItem(CURRENT_BABY_STORAGE_KEY);
			navigate("/login", { replace: true });
		} catch {
			toast.error("网络异常，请稍后重试");
		} finally {
			setLoggingOut(false);
		}
	};

	return (
		<div className="flex min-h-screen flex-col bg-background font-body-md text-on-surface">
			{/* Top AppBar */}
			<header className="sticky top-0 z-50 flex h-14 w-full items-center justify-between bg-surface px-container-padding">
				<Link
					to="/"
					className="active-scale flex w-10 cursor-pointer items-center justify-start text-primary"
					aria-label="返回"
				>
					<span className="material-symbols-outlined">arrow_back</span>
				</Link>
				<h1 className="flex-1 text-center font-headline-md text-headline-md-mobile text-primary">
					我的
				</h1>
				<div className="flex w-10 items-center justify-end">
					<button
						type="button"
						className="active-scale cursor-pointer text-primary"
						aria-label="设置"
					>
						<span className="material-symbols-outlined">settings</span>
					</button>
				</div>
			</header>

			<main className="flex-1 px-[20px] pb-32">
				{/* 我的宝宝：切换 + 当前档案管理 */}
				<section className="mt-6 mb-8 space-y-3">
					<div className="flex items-center justify-between">
						<span className="font-semibold text-primary text-xs tracking-wide">
							我的宝宝
						</span>
						<BabySwitcher />
					</div>
					<CurrentBabyCard />
				</section>

				{/* User Info */}
				<section className="mt-8 mb-8 flex flex-col items-center">
					<div className="relative mb-4">
						<div className="soft-shadow h-24 w-24 overflow-hidden rounded-full border-4 border-white">
							<img
								className="h-full w-full object-cover"
								src="https://lh3.googleusercontent.com/aida-public/AB6AXuCXwaN78XLN5tRWOQbW0B8fEFmwt14jXaLtQz9dd8VHBxRFzKbBcQ57udWT3ASeUtPMBaAyZgMKG4iBnkVaXsJ09X03Ir24METqru0WatXwAuZ0DPz0m3RaTecSMsDZFybnrbjQSxn7aWtvmMWL_tImIzB_TOkb9kr-3A8pLL3luFNsuOPxmFeh5veWeahb6ztSGbJyOgaLTrYlLdABbTXiRL4JjYY6BdxoN8Zo_vBUhpmelWJ06x55"
								alt="用户头像"
							/>
						</div>
						<div className="absolute right-0 bottom-0 rounded-full border-2 border-white bg-primary p-1.5 text-white">
							<span
								className="material-symbols-outlined"
								style={{ fontSize: "16px" }}
							>
								edit
							</span>
						</div>
					</div>
					<h2 className="mb-1 font-headline-lg font-semibold text-[24px] text-on-surface leading-8">
						宝宝的守护者
					</h2>
					<p className="text-[14px] text-text-soft leading-5">138 **** 8888</p>
				</section>

				{/* Stats Cards */}
				<div className="mb-8 grid grid-cols-2 gap-[12px]">
					<div className="soft-shadow flex flex-col items-center rounded-xl bg-surface-container-lowest p-4">
						<span className="font-headline-md font-semibold text-[20px] text-sage-deep leading-7">
							128
						</span>
						<span className="font-semibold text-[12px] text-text-soft leading-4 tracking-[0.05em]">
							成长记录
						</span>
					</div>
					<div className="soft-shadow flex flex-col items-center rounded-xl bg-surface-container-lowest p-4">
						<span className="font-headline-md font-semibold text-[20px] text-sage-deep leading-7">
							15
						</span>
						<span className="font-semibold text-[12px] text-text-soft leading-4 tracking-[0.05em]">
							相册回顾
						</span>
					</div>
				</div>

				{/* Menu Items */}
				<div className="soft-shadow overflow-hidden rounded-xl bg-surface-container-lowest">
					{menuItems.map((item, index) => (
						<button
							type="button"
							key={item.label}
							className={`flex w-full items-center justify-between p-5 transition-all hover:bg-surface-container-low active:scale-[0.98] ${index < menuItems.length - 1 ? "border-surface-container border-b" : ""}`}
						>
							<div className="flex items-center gap-4">
								<div
									className={`h-10 w-10 rounded-full ${item.bg} flex items-center justify-center`}
								>
									<span
										className={`material-symbols-outlined ${item.iconColor}`}
									>
										{item.icon}
									</span>
								</div>
								<span className="text-[16px] text-on-surface leading-6">
									{item.label}
								</span>
							</div>
							<span className="material-symbols-outlined text-outline-variant">
								chevron_right
							</span>
						</button>
					))}
				</div>

				{/* Logout */}
				<div className="mt-8 px-4">
					<button
						type="button"
						className="w-full rounded-full border border-coral-warm py-4 text-[16px] text-coral-warm leading-7 transition-all hover:border-error hover:bg-error-container hover:text-error active:scale-[0.98]"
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
					<button
						type="button"
						aria-label="关闭"
						className="absolute inset-0 bg-on-background/40 backdrop-blur-sm"
						onClick={() => setShowLogoutDialog(false)}
					/>
					<div className="soft-shadow fade-in zoom-in relative w-full max-w-sm animate-in rounded-3xl bg-surface-bright p-8 duration-200">
						<h3 className="mb-4 text-center font-headline-lg font-semibold text-[24px] leading-8">
							确认退出？
						</h3>
						<p className="mb-8 text-center text-[16px] text-text-soft leading-6">
							退出登录后将无法实时记录宝宝的珍贵瞬间。
						</p>
						<div className="flex flex-col gap-3">
							<button
								type="button"
								className="w-full rounded-full bg-primary py-4 text-[16px] text-white leading-7 transition-transform active:scale-[0.98]"
								onClick={() => setShowLogoutDialog(false)}
							>
								继续使用
							</button>
							<button
								type="button"
								disabled={loggingOut}
								className="w-full rounded-full py-4 text-[16px] text-coral-warm leading-7 transition-transform active:scale-[0.98] disabled:opacity-60"
								onClick={handleLogout}
							>
								{loggingOut ? "退出中…" : "退出登录"}
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
