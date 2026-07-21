import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import BottomNav from "@/components/bottom-nav";
import Loader from "@/components/loader";
import { useCurrentBaby } from "../lib/current-baby";
import { trpc } from "../utils/trpc";
import type { Route } from "./+types/timeline";

export function meta(_: Route.MetaArgs) {
	return [
		{ title: "成长时间轴 - 宝宝记" },
		{ name: "description", content: "按时间回顾宝宝的成长点滴" },
	];
}

type Filter = "all" | "milestone" | "photo" | "video" | "journal";
const FILTERS: { value: Filter; label: string }[] = [
	{ value: "all", label: "全部" },
	{ value: "milestone", label: "重要时刻" },
	{ value: "photo", label: "照片" },
	{ value: "video", label: "视频" },
	{ value: "journal", label: "日记" },
];

function formatCnDate(d: string | Date) {
	const dt = new Date(d);
	return `${String(dt.getUTCMonth() + 1).padStart(2, "0")}月${String(dt.getUTCDate()).padStart(2, "0")}日`;
}

export default function Timeline() {
	const navigate = useNavigate();
	const {
		currentBaby,
		currentBabyId,
		isLoading: babyLoading,
	} = useCurrentBaby();
	const [filter, setFilter] = useState<Filter>("all");

	const query = useInfiniteQuery(
		trpc.record.timeline.infiniteQueryOptions(
			{ babyId: currentBabyId ?? "", filter },
			{
				enabled: !!currentBabyId,
				getNextPageParam: (last) => last.nextCursor ?? undefined,
			},
		),
	);

	const items = query.data?.pages.flatMap((p) => p.items) ?? [];

	// 触底加载
	const sentinelRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const el = sentinelRef.current;
		if (!el) return;
		const io = new IntersectionObserver((entries) => {
			if (
				entries[0]?.isIntersecting &&
				query.hasNextPage &&
				!query.isFetchingNextPage
			) {
				query.fetchNextPage();
			}
		});
		io.observe(el);
		return () => io.disconnect();
	}, [query.hasNextPage, query.isFetchingNextPage, query.fetchNextPage]);

	if (babyLoading) {
		return (
			<Shell>
				<div className="grid flex-1 place-items-center">
					<Loader />
				</div>
			</Shell>
		);
	}

	if (!currentBaby) {
		return (
			<Shell>
				<div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
					<div className="mb-4 grid h-20 w-20 place-items-center rounded-full bg-primary-fixed text-primary">
						<span className="material-symbols-outlined text-4xl">
							photo_library
						</span>
					</div>
					<h2 className="font-semibold text-lg text-on-surface">
						还没有宝宝档案
					</h2>
					<Link
						to="/baby/new"
						className="soft-shadow mt-6 rounded-full bg-primary px-8 py-3 font-semibold text-white"
					>
						创建宝宝档案
					</Link>
				</div>
			</Shell>
		);
	}

	// 按月龄分组：连续相同 ageMonths 归为一组
	let lastGroup: number | null = null;

	return (
		<Shell>
			{/* 筛选 tab */}
			<div className="hide-scrollbar flex gap-2 overflow-x-auto px-5 pt-2 pb-3">
				{FILTERS.map((f) => (
					<button
						key={f.value}
						type="button"
						onClick={() => setFilter(f.value)}
						className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm ${filter === f.value ? "bg-primary text-white" : "bg-surface-container-low text-on-surface-variant"}`}
					>
						{f.label}
					</button>
				))}
			</div>

			<main className="flex-1 px-5 pb-24">
				{query.isLoading ? (
					<div className="grid place-items-center py-16">
						<Loader />
					</div>
				) : items.length === 0 ? (
					<div className="flex flex-col items-center justify-center py-20 text-center text-text-soft">
						<span className="material-symbols-outlined mb-2 text-5xl opacity-40">
							timeline
						</span>
						<p className="text-sm">
							{filter === "all" ? "还没有成长记录" : "没有符合筛选的记录"}
						</p>
						{filter === "all" && (
							<Link
								to="/record/new"
								className="mt-4 font-semibold text-primary text-sm"
							>
								去记录第一条 →
							</Link>
						)}
					</div>
				) : (
					<ol className="relative space-y-4 border-primary-fixed border-l-2 pl-5">
						{items.map((item) => {
							const showGroup = item.ageMonths !== lastGroup;
							lastGroup = item.ageMonths;
							return (
								<li key={item.id} className="relative">
									{showGroup && (
										<div className="absolute top-0 -left-[27px]">
											<span className="rounded-full bg-primary px-2 py-0.5 font-semibold text-[10px] text-white">
												{item.ageMonths}月龄
											</span>
										</div>
									)}
									<span className="absolute top-9 -left-[26px] h-2.5 w-2.5 rounded-full bg-primary-fixed ring-4 ring-background" />
									<TimelineCard
										item={item}
										onClick={() => navigate(`/record/${item.id}`)}
									/>
								</li>
							);
						})}
					</ol>
				)}

				<div ref={sentinelRef} className="h-8" />
				{query.isFetchingNextPage && (
					<div className="grid place-items-center py-4">
						<Loader />
					</div>
				)}
			</main>
		</Shell>
	);
}

function TimelineCard({
	item,
	onClick,
}: {
	item: {
		recordDate: string | Date;
		age: string;
		summary: string | null;
		tags: string[];
		isMilestone: boolean;
		milestoneName: string | null;
		coverUrl: string | null;
		coverType: "image" | "video" | null;
		mediaCount: number;
	};
	onClick: () => void;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={`soft-shadow mt-6 flex w-full gap-3 rounded-2xl bg-surface-container-lowest p-3 text-left ${item.isMilestone ? "border-2 border-coral-warm" : ""}`}
		>
			{item.coverUrl && (
				<div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-container">
					<img
						src={item.coverUrl}
						alt=""
						className="h-full w-full object-cover"
					/>
					{item.coverType === "video" && (
						<span className="material-symbols-outlined absolute inset-0 grid place-items-center text-white/90">
							play_circle
						</span>
					)}
					{item.mediaCount > 1 && (
						<span className="absolute right-1 bottom-1 rounded-full bg-on-background/60 px-1.5 text-[10px] text-white">
							{item.mediaCount}
						</span>
					)}
				</div>
			)}
			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-2">
					<span className="text-sm text-text-soft">
						{formatCnDate(item.recordDate)}
					</span>
					{item.isMilestone && (
						<span className="inline-flex items-center gap-0.5 text-coral-warm text-xs">
							<span className="material-symbols-outlined text-[14px]">
								star
							</span>
							{item.milestoneName}
						</span>
					)}
				</div>
				{item.summary && (
					<p className="mt-1 line-clamp-2 text-on-surface text-sm">
						{item.summary}
					</p>
				)}
				{item.tags.length > 0 && (
					<div className="mt-1.5 flex flex-wrap gap-1">
						{item.tags.slice(0, 3).map((t) => (
							<span key={t} className="text-primary text-xs">
								#{t}
							</span>
						))}
					</div>
				)}
			</div>
		</button>
	);
}

function Shell({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex min-h-dvh flex-col bg-background">
			<header className="sticky top-0 z-40 flex h-14 items-center justify-center bg-surface px-5">
				<h1 className="font-semibold text-primary">成长时间轴</h1>
			</header>
			{children}
			<BottomNav />
		</div>
	);
}
