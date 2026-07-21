import { useMutation, useQuery } from "@tanstack/react-query";
import type { AppRouter } from "@tiny-steps/api/routers/index";
import type { inferRouterOutputs } from "@trpc/server";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import BottomNav from "@/components/bottom-nav";
import { GrowthChart, type GrowthChartPoint } from "@/components/growth-chart";
import Loader from "@/components/loader";
import { useCurrentBaby } from "../lib/current-baby";
import { queryClient, trpc } from "../utils/trpc";
import type { Route } from "./+types/growth";

export function meta(_: Route.MetaArgs) {
	return [
		{ title: "成长记录 - 宝宝记" },
		{ name: "description", content: "查看宝宝的身高体重成长趋势" },
	];
}

type MetricDTO = NonNullable<inferRouterOutputs<AppRouter>["metric"]["latest"]>;

type Range = "0-6" | "6-12" | "12-24" | "all";

const RANGE_TABS: { value: Range; label: string }[] = [
	{ value: "0-6", label: "0-6月" },
	{ value: "6-12", label: "6-12月" },
	{ value: "12-24", label: "1-2岁" },
	{ value: "all", label: "全部" },
];

/** 客户端本地日历日 YYYY-MM-DD（不用 toISOString，避免 UTC 时区偏差）。 */
function localTodayISO() {
	const n = new Date();
	return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

/** measureDate（ISO 字符串）→ YYYY-MM-DD（用于 input[type=date] 与展示）。 */
function toDateInput(d: string | Date) {
	// 全链路 date-only：字符串直接取前 10 位；Date 按 UTC 分量格式化，避免跨日偏移。
	if (typeof d === "string") return d.slice(0, 10);
	return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

function formatCnDate(d: string | Date) {
	const dt = new Date(d);
	return `${dt.getUTCFullYear()}年${String(dt.getUTCMonth() + 1).padStart(2, "0")}月${String(dt.getUTCDate()).padStart(2, "0")}日`;
}

const formSchema = z
	.object({
		measureDate: z.string().min(1, "请选择测量日期"),
		height: z
			.union([
				z.literal(""),
				z.coerce
					.number()
					.min(20, "身高需在 20-150cm")
					.max(150, "身高需在 20-150cm"),
			])
			.optional(),
		weight: z
			.union([
				z.literal(""),
				z.coerce
					.number()
					.min(0.5, "体重需在 0.5-50kg")
					.max(50, "体重需在 0.5-50kg"),
			])
			.optional(),
		note: z.string().max(200, "备注最多 200 字").optional(),
	})
	.refine(
		(o) =>
			(o.height !== "" && o.height != null) ||
			(o.weight !== "" && o.weight != null),
		{
			message: "身高、体重至少填写一项",
			path: ["height"],
		},
	);

type FieldErrors = Partial<
	Record<"measureDate" | "height" | "weight" | "note", string>
>;

type EditorState =
	| { mode: "create" }
	| { mode: "edit"; metric: MetricDTO }
	| null;

export default function Growth() {
	const {
		currentBaby,
		currentBabyId,
		isLoading: babyLoading,
	} = useCurrentBaby();
	const [range, setRange] = useState<Range>("all");
	const [editor, setEditor] = useState<EditorState>(null);
	const [deleteTarget, setDeleteTarget] = useState<MetricDTO | null>(null);

	const today = localTodayISO();

	const listQuery = useQuery({
		...trpc.metric.list.queryOptions({
			babyId: currentBabyId ?? "",
			range,
			today,
		}),
		enabled: !!currentBabyId,
	});
	const latestQuery = useQuery({
		...trpc.metric.latest.queryOptions({ babyId: currentBabyId ?? "", today }),
		enabled: !!currentBabyId,
	});

	const invalidate = () => {
		queryClient.invalidateQueries({ queryKey: trpc.metric.list.queryKey() });
		queryClient.invalidateQueries({ queryKey: trpc.metric.latest.queryKey() });
	};

	const deleteMut = useMutation(
		trpc.metric.delete.mutationOptions({
			onSuccess: () => {
				invalidate();
				toast.success("记录已删除");
				setDeleteTarget(null);
			},
			onError: (e) => toast.error(e.message ?? "删除失败，请重试"),
		}),
	);

	const records = listQuery.data ?? [];

	const heightData: GrowthChartPoint[] = useMemo(
		() =>
			records.map((r) => ({
				label: `${r.ageMonths}月`,
				value: r.height,
			})),
		[records],
	);
	const weightData: GrowthChartPoint[] = useMemo(
		() =>
			records.map((r) => ({
				label: `${r.ageMonths}月`,
				value: r.weight,
			})),
		[records],
	);

	// 加载中：先展示 loader，避免当前宝宝未就绪时页面/表单以空 babyId 交互
	if (babyLoading) {
		return (
			<>
				<Header />
				<main className="grid flex-1 place-items-center px-8 pb-24">
					<Loader />
				</main>
				<BottomNav />
			</>
		);
	}

	// 空状态：无当前宝宝，引导去创建
	if (!currentBaby) {
		return (
			<>
				<Header />
				<main className="flex flex-1 flex-col items-center justify-center px-8 pb-24 text-center">
					<div className="mb-4 grid h-20 w-20 place-items-center rounded-full bg-primary-fixed text-primary">
						<span className="material-symbols-outlined text-4xl">
							monitoring
						</span>
					</div>
					<h2 className="font-semibold text-lg text-on-surface">
						还没有宝宝档案
					</h2>
					<p className="mt-2 text-sm text-text-soft">
						创建宝宝档案后即可记录身高体重、查看成长曲线。
					</p>
					<Link
						to="/baby/new"
						className="soft-shadow mt-6 flex h-12 items-center justify-center rounded-full bg-primary px-8 font-semibold text-white"
					>
						创建宝宝档案
					</Link>
				</main>
				<BottomNav />
			</>
		);
	}

	const latest = latestQuery.data ?? null;

	return (
		<>
			<Header />
			<main className="hide-scrollbar flex-1 overflow-y-auto pb-24">
				{/* 最近一次记录卡 */}
				<section className="mt-4 grid grid-cols-2 gap-3 px-5">
					<div className="smooth-shadow col-span-2 rounded-[24px] border border-white/50 bg-surface-container-lowest p-5">
						<div className="flex items-center justify-between">
							<div>
								<p className="font-label-caps text-[10px] text-text-soft tracking-wide">
									最近一次记录
								</p>
								<p className="font-semibold text-lg text-on-surface">
									{currentBaby?.name ?? "宝宝"}
									{latest ? ` · ${latest.age.months}` : ""}
								</p>
							</div>
							{latest && (
								<span className="text-text-soft text-xs">
									{formatCnDate(latest.measureDate)}
								</span>
							)}
						</div>
					</div>

					<div className="smooth-shadow relative overflow-hidden rounded-[24px] border border-white/50 bg-surface-container-lowest p-5">
						<span className="material-symbols-outlined absolute -top-4 -right-4 text-[80px] opacity-10">
							straighten
						</span>
						<p className="mb-1 font-label-caps text-[10px] text-sage-deep tracking-wide">
							身高 (cm)
						</p>
						<span className="font-semibold text-3xl text-primary">
							{latest?.height ?? "—"}
						</span>
					</div>

					<div className="smooth-shadow relative overflow-hidden rounded-[24px] border border-white/50 bg-surface-container-lowest p-5">
						<span className="material-symbols-outlined absolute -top-4 -right-4 text-[80px] opacity-10">
							monitor_weight
						</span>
						<p className="mb-1 font-label-caps text-[10px] text-coral-warm tracking-wide">
							体重 (kg)
						</p>
						<span className="font-semibold text-3xl text-secondary">
							{latest?.weight ?? "—"}
						</span>
					</div>
				</section>

				{/* 月龄范围 tab */}
				<section className="mt-6 px-5">
					<div className="flex items-center justify-between">
						<h2 className="font-semibold text-base text-on-surface">
							成长趋势
						</h2>
						<div className="flex rounded-full bg-surface-container-high p-1">
							{RANGE_TABS.map((tab) => (
								<button
									key={tab.value}
									type="button"
									onClick={() => setRange(tab.value)}
									className={`rounded-full px-3 py-1 font-label-caps text-[10px] transition-all ${range === tab.value ? "bg-surface-container-lowest text-primary shadow-sm" : "text-text-soft"}`}
								>
									{tab.label}
								</button>
							))}
						</div>
					</div>

					{records.length === 0 ? (
						<div className="smooth-shadow mt-4 rounded-[24px] border border-white/50 bg-surface-container-lowest p-8 text-center">
							<p className="text-sm text-text-soft">该区间暂无记录</p>
						</div>
					) : (
						<div className="mt-4 space-y-5">
							{/* 身高曲线 */}
							<div className="smooth-shadow rounded-[24px] border border-white/50 bg-surface-container-lowest p-5">
								<div className="mb-3 flex items-center gap-2">
									<span
										className="h-3 w-3 rounded-full"
										style={{ backgroundColor: "#6B8E7E" }}
									/>
									<span className="font-label-caps text-[10px] text-on-surface tracking-wide">
										身高曲线 (cm)
									</span>
								</div>
								<GrowthChart data={heightData} color="#6B8E7E" unit="cm" />
							</div>

							{/* 体重曲线 */}
							<div className="smooth-shadow rounded-[24px] border border-white/50 bg-surface-container-lowest p-5">
								<div className="mb-3 flex items-center gap-2">
									<span
										className="h-3 w-3 rounded-full"
										style={{ backgroundColor: "#E88D7D" }}
									/>
									<span className="font-label-caps text-[10px] text-on-surface tracking-wide">
										体重曲线 (kg)
									</span>
								</div>
								<GrowthChart data={weightData} color="#E88D7D" unit="kg" />
							</div>
						</div>
					)}
				</section>

				{/* 历史记录 */}
				<section className="mt-6 px-5 pb-8">
					<h2 className="mb-4 font-semibold text-base text-on-surface">
						历史记录
					</h2>
					{records.length === 0 ? (
						<p className="text-sm text-text-soft">
							还没有测量记录，点右下角按钮添加。
						</p>
					) : (
						<div className="space-y-3">
							{[...records].reverse().map((item) => (
								<div
									key={item.id}
									className="smooth-shadow rounded-2xl border border-white/50 bg-surface-container-lowest p-4"
								>
									<div className="flex items-start justify-between">
										<div>
											<p className="font-semibold text-on-surface text-sm">
												{item.age.months}
											</p>
											<p className="text-text-soft text-xs">
												{formatCnDate(item.measureDate)}
											</p>
										</div>
										<div className="flex gap-1">
											<button
												type="button"
												onClick={() =>
													setEditor({ mode: "edit", metric: item })
												}
												className="rounded-full p-1.5 text-text-soft hover:bg-surface-container-low"
												aria-label="编辑"
											>
												<span className="material-symbols-outlined text-lg">
													edit
												</span>
											</button>
											<button
												type="button"
												onClick={() => setDeleteTarget(item)}
												className="rounded-full p-1.5 text-text-soft hover:bg-surface-container-low"
												aria-label="删除"
											>
												<span className="material-symbols-outlined text-lg">
													delete
												</span>
											</button>
										</div>
									</div>
									<div className="mt-3 flex gap-6">
										<div className="flex flex-col">
											<span className="font-label-caps text-[10px] text-sage-deep">
												身高
											</span>
											<span className="font-semibold text-primary">
												{item.height ?? "—"}
												<small className="ml-0.5 text-[10px]">cm</small>
											</span>
										</div>
										<div className="flex flex-col">
											<span className="font-label-caps text-[10px] text-coral-warm">
												体重
											</span>
											<span className="font-semibold text-secondary">
												{item.weight ?? "—"}
												<small className="ml-0.5 text-[10px]">kg</small>
											</span>
										</div>
										{item.note && (
											<div className="flex min-w-0 flex-col">
												<span className="font-label-caps text-[10px] text-text-soft">
													备注
												</span>
												<span className="truncate text-on-surface-variant text-sm">
													{item.note}
												</span>
											</div>
										)}
									</div>
								</div>
							))}
						</div>
					)}
				</section>
			</main>

			{/* FAB */}
			<button
				type="button"
				onClick={() => setEditor({ mode: "create" })}
				className="fixed right-6 bottom-24 z-[60] flex h-14 w-14 items-center justify-center rounded-[20px] bg-primary text-on-primary shadow-lg transition-all active:scale-90"
				aria-label="添加记录"
			>
				<span className="material-symbols-outlined text-3xl">add</span>
			</button>

			{editor && currentBabyId && (
				<MetricEditor
					babyId={currentBabyId}
					today={today}
					state={editor}
					onClose={() => setEditor(null)}
					onSaved={() => {
						invalidate();
						setEditor(null);
					}}
				/>
			)}

			{deleteTarget && (
				<ConfirmDialog
					title="删除记录"
					message={`确定删除 ${formatCnDate(deleteTarget.measureDate)} 的测量记录吗？此操作不可撤销。`}
					confirmLabel="删除"
					destructive
					pending={deleteMut.isPending}
					onCancel={() => setDeleteTarget(null)}
					onConfirm={() => deleteMut.mutate({ id: deleteTarget.id })}
				/>
			)}

			<BottomNav />
		</>
	);
}

function Header() {
	return (
		<header className="sticky top-0 z-50 flex h-14 w-full items-center justify-between bg-surface px-5">
			<Link
				to="/"
				className="active-scale flex w-10 items-center justify-start text-primary"
				aria-label="返回"
			>
				<span className="material-symbols-outlined">arrow_back</span>
			</Link>
			<h1 className="flex-1 text-center font-semibold text-lg text-primary">
				成长记录
			</h1>
			<div className="w-10" />
		</header>
	);
}

function ConfirmDialog({
	title,
	message,
	confirmLabel,
	destructive,
	pending,
	onCancel,
	onConfirm,
}: {
	title: string;
	message: string;
	confirmLabel: string;
	destructive?: boolean;
	pending?: boolean;
	onCancel: () => void;
	onConfirm: () => void;
}) {
	return (
		<div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-6">
			<div className="smooth-shadow w-full max-w-sm rounded-3xl bg-surface-container-lowest p-6">
				<h3 className="font-semibold text-lg text-on-surface">{title}</h3>
				<p className="mt-2 text-sm text-text-soft">{message}</p>
				<div className="mt-6 flex gap-3">
					<button
						type="button"
						onClick={onCancel}
						disabled={pending}
						className="flex-1 rounded-full border border-outline-variant py-3 font-semibold text-on-surface text-sm disabled:opacity-60"
					>
						取消
					</button>
					<button
						type="button"
						onClick={onConfirm}
						disabled={pending}
						className={`flex-1 rounded-full py-3 font-semibold text-sm text-white disabled:opacity-60 ${destructive ? "bg-error" : "bg-primary"}`}
					>
						{pending ? "处理中…" : confirmLabel}
					</button>
				</div>
			</div>
		</div>
	);
}

function MetricEditor({
	babyId,
	today,
	state,
	onClose,
	onSaved,
}: {
	babyId: string;
	today: string;
	state: NonNullable<EditorState>;
	onClose: () => void;
	onSaved: () => void;
}) {
	const isEdit = state.mode === "edit";
	const existing = isEdit ? state.metric : null;

	const [measureDate, setMeasureDate] = useState(
		existing ? toDateInput(existing.measureDate) : localTodayISO(),
	);
	const [height, setHeight] = useState(
		existing?.height != null ? String(existing.height) : "",
	);
	const [weight, setWeight] = useState(
		existing?.weight != null ? String(existing.weight) : "",
	);
	const [note, setNote] = useState(existing?.note ?? "");
	const [errors, setErrors] = useState<FieldErrors>({});
	// 同日确认：create 返回 needsConfirm 时进入
	const [pendingDup, setPendingDup] = useState<{
		existingId: string;
		measureDate: string;
		height: number | null;
		weight: number | null;
		note: string | null;
	} | null>(null);

	const createMut = useMutation(
		trpc.metric.create.mutationOptions({
			// 成功创建（非需确认）统一在此收尾；needsConfirm 分支由每次 mutate 的
			// onSuccess 处理（弹同日确认），此处忽略以免重复 toast。
			onSuccess: (res) => {
				if (res.needsConfirm) return;
				toast.success("记录已保存");
				onSaved();
			},
			onError: (e) => toast.error(e.message ?? "保存失败，请重试"),
		}),
	);
	const updateMut = useMutation(
		trpc.metric.update.mutationOptions({
			onSuccess: () => {
				toast.success("已保存修改");
				onSaved();
			},
			onError: (e) => toast.error(e.message ?? "保存失败，请重试"),
		}),
	);

	const submitting = createMut.isPending || updateMut.isPending;

	const parse = () => {
		const parsed = formSchema.safeParse({
			measureDate,
			height,
			weight,
			note: note || undefined,
		});
		if (!parsed.success) {
			const flat = z.flattenError(parsed.error).fieldErrors;
			setErrors({
				measureDate: flat.measureDate?.[0],
				height: flat.height?.[0],
				weight: flat.weight?.[0],
				note: flat.note?.[0],
			});
			return null;
		}
		setErrors({});
		const d = parsed.data;
		return {
			measureDate: d.measureDate,
			height: d.height === "" || d.height == null ? null : d.height,
			weight: d.weight === "" || d.weight == null ? null : d.weight,
			note: d.note?.trim() ? d.note.trim() : null,
		};
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (submitting) return;
		const payload = parse();
		if (!payload) return;

		if (isEdit && existing) {
			updateMut.mutate({ id: existing.id, today, ...payload });
			return;
		}
		// create：先不带 force，若同日已有记录则弹确认
		createMut.mutate(
			{ babyId, today, force: false, ...payload },
			{
				onSuccess: (res) => {
					if (res.needsConfirm) {
						setPendingDup({ ...payload, existingId: res.existingId });
					}
				},
			},
		);
	};

	// 保留：同日再新增一条
	const confirmForce = () => {
		if (!pendingDup) return;
		const { existingId: _ignored, ...payload } = pendingDup;
		createMut.mutate(
			{ babyId, today, force: true, ...payload },
			{
				onSuccess: (res) => {
					if (!res.needsConfirm) {
						setPendingDup(null);
					}
				},
			},
		);
	};

	// 覆盖：更新同日已有记录
	const confirmOverwrite = () => {
		if (!pendingDup) return;
		const { existingId, ...payload } = pendingDup;
		updateMut.mutate(
			{ id: existingId, today, ...payload },
			{ onSuccess: () => setPendingDup(null) },
		);
	};

	return (
		<div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40 sm:items-center">
			<form
				onSubmit={handleSubmit}
				noValidate
				className="smooth-shadow w-full max-w-md rounded-t-3xl bg-surface-container-lowest p-6 pb-8 sm:rounded-3xl"
			>
				<div className="mb-4 flex items-center justify-between">
					<h3 className="font-semibold text-lg text-on-surface">
						{isEdit ? "编辑记录" : "新增记录"}
					</h3>
					<button
						type="button"
						onClick={onClose}
						className="rounded-full p-1 text-text-soft hover:bg-surface-container-low"
						aria-label="关闭"
					>
						<span className="material-symbols-outlined">close</span>
					</button>
				</div>

				<div className="space-y-4">
					<Field label="测量日期" error={errors.measureDate}>
						<input
							type="date"
							value={measureDate}
							max={today}
							onChange={(e) => setMeasureDate(e.target.value)}
							className="soft-shadow w-full rounded-xl bg-surface-container-low p-3 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
						/>
					</Field>

					<div className="flex gap-3">
						<Field label="身高 (cm)" error={errors.height} className="flex-1">
							<input
								type="number"
								inputMode="decimal"
								step="0.1"
								value={height}
								onChange={(e) => setHeight(e.target.value)}
								placeholder="选填"
								className="soft-shadow w-full rounded-xl bg-surface-container-low p-3 text-on-surface placeholder:text-text-soft focus:outline-none focus:ring-1 focus:ring-primary"
							/>
						</Field>
						<Field label="体重 (kg)" error={errors.weight} className="flex-1">
							<input
								type="number"
								inputMode="decimal"
								step="0.1"
								value={weight}
								onChange={(e) => setWeight(e.target.value)}
								placeholder="选填"
								className="soft-shadow w-full rounded-xl bg-surface-container-low p-3 text-on-surface placeholder:text-text-soft focus:outline-none focus:ring-1 focus:ring-primary"
							/>
						</Field>
					</div>

					<Field label="备注（可选）" error={errors.note}>
						<input
							type="text"
							value={note}
							onChange={(e) => setNote(e.target.value)}
							placeholder="如：体检正常"
							className="soft-shadow w-full rounded-xl bg-surface-container-low p-3 text-on-surface placeholder:text-text-soft focus:outline-none focus:ring-1 focus:ring-primary"
						/>
					</Field>
				</div>

				<button
					type="submit"
					disabled={submitting}
					className="soft-shadow mt-6 flex h-12 w-full items-center justify-center rounded-full bg-primary font-semibold text-white disabled:opacity-60"
				>
					{submitting ? "保存中…" : isEdit ? "保存修改" : "保存"}
				</button>
			</form>

			{pendingDup && (
				<div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 px-6">
					<div className="w-full max-w-sm rounded-3xl bg-surface-container-lowest p-6">
						<h3 className="mb-2 text-center font-semibold text-lg text-on-surface">
							当日已有记录
						</h3>
						<p className="mb-6 text-center text-sm text-text-soft">
							{formatCnDate(pendingDup.measureDate)}{" "}
							已存在测量记录，你想怎么处理？
						</p>
						<div className="flex flex-col gap-3">
							<button
								type="button"
								disabled={submitting}
								onClick={confirmOverwrite}
								className="w-full rounded-full bg-primary py-3 font-semibold text-white disabled:opacity-60"
							>
								覆盖已有记录
							</button>
							<button
								type="button"
								disabled={submitting}
								onClick={confirmForce}
								className="w-full rounded-full border border-primary py-3 font-semibold text-primary disabled:opacity-60"
							>
								保留，再新增一条
							</button>
							<button
								type="button"
								disabled={submitting}
								onClick={() => setPendingDup(null)}
								className="w-full py-3 text-sm text-text-soft"
							>
								取消
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

function Field({
	label,
	error,
	className,
	children,
}: {
	label: string;
	error?: string;
	className?: string;
	children: React.ReactNode;
}) {
	return (
		<div className={`space-y-1.5 ${className ?? ""}`}>
			<span className="block px-1 font-semibold text-primary text-xs tracking-wide">
				{label}
			</span>
			{children}
			{error && <p className="px-1 text-error text-xs">{error}</p>}
		</div>
	);
}
