import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import BabySwitcher from "@/components/baby-switcher";
import BottomNav from "@/components/bottom-nav";
import Loader from "@/components/loader";
import { useCurrentBaby } from "../lib/current-baby";
import { trpc } from "../utils/trpc";
import type { Route } from "./+types/_index";

export function meta(_: Route.MetaArgs) {
	return [
		{ title: "宝宝记 - 首页" },
		{ name: "description", content: "记录宝宝的每一份成长" },
	];
}

function localTodayISO() {
	const n = new Date();
	return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

function formatCnDate(d: string | Date) {
	const dt = new Date(d);
	return `${dt.getUTCFullYear()}年${String(dt.getUTCMonth() + 1).padStart(2, "0")}月${String(dt.getUTCDate()).padStart(2, "0")}日`;
}

const genderLabel: Record<string, string> = {
	male: "小王子",
	female: "小公主",
	other: "宝宝",
};

export default function Home() {
	const {
		currentBaby,
		currentBabyId,
		isLoading: babyLoading,
	} = useCurrentBaby();

	const { data, isError } = useQuery({
		...trpc.dashboard.home.queryOptions({
			babyId: currentBabyId ?? "",
			today: localTodayISO(),
		}),
		enabled: !!currentBabyId,
	});

	if (babyLoading) {
		return (
			<div className="grid min-h-dvh place-items-center bg-surface">
				<Loader />
			</div>
		);
	}

	return (
		<div className="min-h-screen overflow-x-hidden bg-surface pb-24 font-body-md text-on-surface">
			<header className="fixed top-0 right-0 left-0 z-50 flex h-14 w-full items-center justify-between bg-surface/80 px-5 backdrop-blur-md">
				<div className="flex items-center gap-2">
					<span
						className="material-symbols-outlined text-primary"
						style={{ fontVariationSettings: "'FILL' 1" }}
					>
						child_care
					</span>
					<h1 className="font-headline-md font-semibold text-[20px] text-primary">
						宝宝记
					</h1>
				</div>
				{currentBaby && <BabySwitcher />}
			</header>

			{!currentBaby ? (
				<main className="flex min-h-dvh flex-col items-center justify-center px-8 text-center">
					<div className="mb-4 grid h-24 w-24 place-items-center rounded-full bg-primary-container/20 text-primary">
						<span className="material-symbols-outlined text-5xl">
							child_care
						</span>
					</div>
					<h2 className="font-headline-lg font-semibold text-on-surface text-xl">
						欢迎来到宝宝记
					</h2>
					<p className="mt-2 text-sm text-text-soft">
						创建宝宝档案，开始记录成长的每一刻
					</p>
					<Link
						to="/baby/new"
						className="mt-6 rounded-full bg-primary px-8 py-3.5 font-semibold text-on-primary shadow-[0_8px_24px_rgba(74,100,88,0.2)]"
					>
						创建宝宝档案
					</Link>
				</main>
			) : (
				<main className="mt-14 space-y-8 px-5 pt-4">
					{/* 宝宝卡：头像 / 昵称 / 当前月龄 */}
					<section className="relative flex flex-col items-center overflow-hidden rounded-[32px] bg-primary-container/10 p-6 text-center">
						<div className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-butter-glow/30 blur-3xl" />
						<div className="relative mb-4 h-24 w-24 overflow-hidden rounded-full border-4 border-white shadow-xl ring-4 ring-primary/5">
							{data?.baby.avatarUrl ? (
								<img
									src={data.baby.avatarUrl}
									alt=""
									className="h-full w-full object-cover"
								/>
							) : (
								<div className="grid h-full w-full place-items-center bg-primary-fixed text-3xl text-primary">
									{currentBaby.name[0]}
								</div>
							)}
						</div>
						<h2 className="mb-1 font-headline-lg font-semibold text-[20px] text-on-surface">
							{currentBaby.name}
						</h2>
						<div className="flex flex-col items-center">
							<span className="font-bold text-[28px] text-sage-deep tracking-tight">
								{data?.baby.age.full ?? currentBaby.age.full}
							</span>
							<span className="mt-1 font-semibold text-[12px] text-text-soft tracking-wide">
								{genderLabel[currentBaby.gender]} · 出生{" "}
								{formatCnDate(currentBaby.birthday)}
							</span>
						</div>
					</section>

					{/* 主 CTA */}
					<section>
						<Link
							to="/record/new"
							className="flex w-full items-center justify-center gap-3 rounded-[24px] bg-primary py-5 text-on-primary shadow-[0_8px_24px_rgba(74,100,88,0.15)]"
						>
							<span
								className="material-symbols-outlined"
								style={{ fontVariationSettings: "'FILL' 1" }}
							>
								add_circle
							</span>
							<span className="font-headline-md font-semibold text-[20px]">
								写成长记录
							</span>
						</Link>
					</section>

					{/* 快捷入口 */}
					<section className="grid grid-cols-3 gap-3">
						<QuickLink
							to="/timeline"
							icon="timeline"
							label="时光轴"
							bg="bg-primary-fixed"
							fg="text-primary"
						/>
						<QuickLink
							to="/growth"
							icon="monitoring"
							label="成长曲线"
							bg="bg-butter-glow"
							fg="text-tertiary"
						/>
						<QuickLink
							to="/vaccines"
							icon="vaccines"
							label="疫苗记录"
							bg="bg-secondary-fixed"
							fg="text-secondary"
						/>
					</section>

					{/* 最近动态 */}
					<section className="space-y-4">
						<div className="flex items-center justify-between">
							<h3 className="font-headline-md font-semibold text-[20px] text-on-surface">
								最近动态
							</h3>
							<Link
								to="/timeline"
								className="flex items-center font-semibold text-[12px] text-primary"
							>
								查看全部
								<span className="material-symbols-outlined ml-1 text-[16px]">
									chevron_right
								</span>
							</Link>
						</div>
						{isError ? (
							<div className="rounded-[28px] border border-surface-container bg-white p-8 text-center text-sm text-text-soft">
								动态加载失败，请稍后重试
							</div>
						) : data?.latestRecord ? (
							<Link
								to={`/record/${data.latestRecord.id}`}
								className="block overflow-hidden rounded-[28px] border border-surface-container bg-white shadow-[0_8px_24px_rgba(152,180,166,0.12)]"
							>
								{data.latestRecord.coverUrl && (
									<div className="relative h-56 w-full">
										<img
											src={data.latestRecord.coverUrl}
											alt=""
											className="h-full w-full object-cover"
										/>
										<span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 font-semibold text-[12px] text-sage-deep shadow-sm backdrop-blur-md">
											{formatCnDate(data.latestRecord.recordDate)}
										</span>
									</div>
								)}
								<div className="space-y-2 p-5">
									<div className="flex items-center gap-2">
										{data.latestRecord.isMilestone && (
											<span className="inline-flex items-center gap-0.5 text-coral-warm text-xs">
												<span className="material-symbols-outlined text-[16px]">
													star
												</span>
												{data.latestRecord.milestoneName}
											</span>
										)}
										{!data.latestRecord.coverUrl && (
											<span className="text-text-soft text-xs">
												{formatCnDate(data.latestRecord.recordDate)}
											</span>
										)}
									</div>
									{data.latestRecord.summary && (
										<p className="line-clamp-2 text-[14px] text-on-surface-variant leading-relaxed">
											{data.latestRecord.summary}
										</p>
									)}
								</div>
							</Link>
						) : (
							<div className="rounded-[28px] border border-surface-container bg-white p-8 text-center text-sm text-text-soft">
								还没有成长记录，
								<Link to="/record/new" className="font-semibold text-primary">
									去记录第一条
								</Link>
							</div>
						)}
					</section>

					{/* 上次身高体重 */}
					{data?.latestMetric ? (
						<section className="grid grid-cols-2 gap-4 pb-4">
							<StatCard
								label="上次体重"
								value={data.latestMetric.weight}
								unit="kg"
								delta={data.latestMetric.weightDelta}
								isFirst={data.latestMetric.isFirst}
							/>
							<StatCard
								label="上次身高"
								value={data.latestMetric.height}
								unit="cm"
								delta={data.latestMetric.heightDelta}
								isFirst={data.latestMetric.isFirst}
							/>
						</section>
					) : (
						<section className="pb-4">
							<Link
								to="/growth"
								className="block rounded-[24px] bg-surface-container-low p-5 text-center text-sm text-text-soft"
							>
								还没有身高体重记录，去记一笔 →
							</Link>
						</section>
					)}
				</main>
			)}

			<BottomNav />
		</div>
	);
}

function QuickLink({
	to,
	icon,
	label,
	bg,
	fg,
}: {
	to: string;
	icon: string;
	label: string;
	bg: string;
	fg: string;
}) {
	return (
		<Link
			to={to}
			className="flex flex-col items-center justify-center rounded-[20px] bg-white p-4 shadow-[0_4px_12px_rgba(152,180,166,0.08)]"
		>
			<div
				className={`mb-2 grid h-10 w-10 place-items-center rounded-full ${bg} ${fg}`}
			>
				<span className="material-symbols-outlined">{icon}</span>
			</div>
			<span className="font-semibold text-[12px] text-on-surface-variant tracking-wide">
				{label}
			</span>
		</Link>
	);
}

function StatCard({
	label,
	value,
	unit,
	delta,
	isFirst,
}: {
	label: string;
	value: number | null;
	unit: string;
	delta: number | null;
	isFirst: boolean;
}) {
	return (
		<div className="flex flex-col gap-1 rounded-[24px] bg-surface-container-low p-5">
			<span className="font-semibold text-[12px] text-text-soft tracking-wide">
				{label}
			</span>
			<span className="font-headline-lg font-semibold text-[20px] text-on-surface">
				{value ?? "—"} <small className="font-normal text-base">{unit}</small>
			</span>
			{value !== null &&
				(isFirst ? (
					<span className="mt-1 text-text-soft text-xs">首次记录</span>
				) : delta !== null ? (
					<span
						className={`mt-1 text-xs ${delta >= 0 ? "text-sage-deep" : "text-coral-warm"}`}
					>
						{delta >= 0 ? "↑" : "↓"} 较上次 {Math.abs(delta)}
						{unit}
					</span>
				) : null)}
		</div>
	);
}
