import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import Loader from "@/components/loader";
import MediaUploader from "@/components/media-uploader";
import { useCurrentBaby } from "../lib/current-baby";
import { queryClient, trpc } from "../utils/trpc";
import type { Route } from "./+types/record.new";

export function meta(_: Route.MetaArgs) {
	return [{ title: "记录成长 - 宝宝记" }];
}

// 与后端 packages/api/src/lib/milestones.ts 保持一致（前端不可 import 服务端包）
const PRESET_TAGS = ["日常", "睡眠", "辅食", "外出", "第一次", "生日"];
const MILESTONE_EVENTS = [
	"第一次抬头",
	"第一次翻身",
	"第一次独坐",
	"第一次爬行",
	"第一次站立",
	"第一次走路",
	"第一次叫爸妈",
	"第一次长牙",
	"第一次吃辅食",
	"过生日",
];
const MAX_CONTENT = 2000;

function localTodayISO() {
	const n = new Date();
	return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

export default function RecordNew() {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const editId = searchParams.get("id");
	const isEdit = !!editId;
	const {
		currentBaby,
		currentBabyId,
		isLoading: babyLoading,
	} = useCurrentBaby();

	const { data: existing } = useQuery({
		...trpc.record.get.queryOptions({ id: editId ?? "" }),
		enabled: isEdit,
	});

	const [recordDate, setRecordDate] = useState(localTodayISO());
	const [content, setContent] = useState("");
	const [tags, setTags] = useState<string[]>([]);
	const [customTag, setCustomTag] = useState("");
	const [isMilestone, setIsMilestone] = useState(false);
	const [milestoneName, setMilestoneName] = useState("");
	const [keptMediaIds, setKeptMediaIds] = useState<string[]>([]);
	const [newMediaIds, setNewMediaIds] = useState<string[]>([]);
	const [mediaUploading, setMediaUploading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// 编辑时按 id 单次回填，避免 refetch 覆盖用户输入
	const hydratedId = useRef<string | null>(null);
	useEffect(() => {
		if (!existing || hydratedId.current === existing.id) return;
		hydratedId.current = existing.id;
		setRecordDate(new Date(existing.recordDate).toISOString().slice(0, 10));
		setContent(existing.content ?? "");
		setTags(existing.tags);
		setIsMilestone(existing.isMilestone);
		setMilestoneName(existing.milestoneName ?? "");
		setKeptMediaIds(existing.media.map((m) => m.id));
	}, [existing]);

	const mediaIds = [...keptMediaIds, ...newMediaIds];

	const onSuccess = (id: string) => {
		queryClient.invalidateQueries({ queryKey: trpc.record.get.queryKey() });
		toast.success(isEdit ? "已保存修改" : "记录已发布");
		navigate(`/record/${id}`, { replace: true });
	};

	const createMut = useMutation(
		trpc.record.create.mutationOptions({
			onSuccess: (r) => onSuccess(r.id),
			onError: (e) => toast.error(e.message ?? "发布失败，请重试"),
		}),
	);
	const updateMut = useMutation(
		trpc.record.update.mutationOptions({
			onSuccess: (r) => onSuccess(r.id),
			onError: (e) => toast.error(e.message ?? "保存失败，请重试"),
		}),
	);
	const submitting = createMut.isPending || updateMut.isPending;

	const toggleTag = (t: string) =>
		setTags((prev) =>
			prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
		);

	const addCustomTag = () => {
		const t = customTag.trim();
		if (t && !tags.includes(t)) setTags((prev) => [...prev, t]);
		setCustomTag("");
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (submitting) return;
		setError(null);
		if (mediaUploading) {
			setError("请等待媒体上传完成");
			return;
		}
		if (!content.trim() && mediaIds.length === 0) {
			setError("请至少填写日记或添加媒体");
			return;
		}
		if (isMilestone && !milestoneName.trim()) {
			setError("重要时刻需填写事件名称");
			return;
		}
		const payload = {
			recordDate,
			content: content.trim() || null,
			tags,
			isMilestone,
			milestoneName: isMilestone ? milestoneName.trim() : null,
			mediaIds,
			today: localTodayISO(),
		};
		if (isEdit && editId) {
			updateMut.mutate({ id: editId, ...payload });
		} else if (currentBabyId) {
			createMut.mutate({ babyId: currentBabyId, ...payload });
		}
	};

	if (!isEdit && babyLoading) {
		return (
			<div className="grid min-h-dvh place-items-center bg-background">
				<Loader />
			</div>
		);
	}

	if (!isEdit && !currentBaby) {
		return (
			<div className="grid min-h-dvh place-items-center bg-background p-6 text-center">
				<div>
					<p className="mb-3 text-text-soft">请先创建宝宝档案</p>
					<button
						type="button"
						onClick={() => navigate("/baby/new")}
						className="rounded-full bg-primary px-6 py-3 font-semibold text-white"
					>
						去创建
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="flex min-h-dvh flex-col bg-background">
			<header className="sticky top-0 z-40 flex h-14 items-center justify-between bg-surface px-5">
				<button
					type="button"
					onClick={() => navigate(-1)}
					aria-label="返回"
					className="p-2"
				>
					<span className="material-symbols-outlined text-primary">
						arrow_back
					</span>
				</button>
				<h1 className="font-semibold text-primary">
					{isEdit ? "编辑记录" : "记录成长"}
				</h1>
				<button
					type="submit"
					form="record-form"
					disabled={submitting || mediaUploading}
					className="font-semibold text-primary disabled:opacity-50"
				>
					{submitting ? "保存中…" : mediaUploading ? "上传中…" : "发布"}
				</button>
			</header>

			<form
				id="record-form"
				onSubmit={handleSubmit}
				className="flex-1 space-y-6 px-5 py-5"
			>
				<div className="space-y-2">
					<label
						htmlFor="recordDate"
						className="block font-semibold text-primary text-xs"
					>
						日期
					</label>
					<input
						id="recordDate"
						type="date"
						value={recordDate}
						max={localTodayISO()}
						onChange={(e) => setRecordDate(e.target.value)}
						className="soft-shadow w-full rounded-xl bg-surface-container-lowest p-4 text-on-surface"
					/>
				</div>

				<div className="space-y-2">
					<div className="flex items-center justify-between">
						<label
							htmlFor="content"
							className="font-semibold text-primary text-xs"
						>
							日记
						</label>
						<span className="text-text-soft text-xs">
							{content.length}/{MAX_CONTENT}
						</span>
					</div>
					<textarea
						id="content"
						value={content}
						maxLength={MAX_CONTENT}
						onChange={(e) => setContent(e.target.value)}
						placeholder="记录这一刻的心情与故事…"
						rows={5}
						className="soft-shadow w-full resize-none rounded-xl bg-surface-container-lowest p-4 text-on-surface placeholder:text-text-soft"
					/>
				</div>

				<div className="space-y-2">
					<span className="block font-semibold text-primary text-xs">
						照片 / 视频
					</span>
					{keptMediaIds.length > 0 && (
						<KeptMediaGrid
							ids={keptMediaIds}
							onRemove={(id) =>
								setKeptMediaIds((p) => p.filter((x) => x !== id))
							}
						/>
					)}
					<MediaUploader
						onChange={setNewMediaIds}
						onUploadingChange={setMediaUploading}
					/>
				</div>

				<div className="space-y-2">
					<span className="block font-semibold text-primary text-xs">标签</span>
					<div className="flex flex-wrap gap-2">
						{[
							...PRESET_TAGS,
							...tags.filter((t) => !PRESET_TAGS.includes(t)),
						].map((t) => (
							<button
								key={t}
								type="button"
								onClick={() => toggleTag(t)}
								className={`rounded-full px-4 py-1.5 text-sm ${tags.includes(t) ? "bg-primary text-white" : "bg-surface-container-low text-on-surface-variant"}`}
							>
								{t}
							</button>
						))}
					</div>
					<div className="flex gap-2">
						<input
							value={customTag}
							onChange={(e) => setCustomTag(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									addCustomTag();
								}
							}}
							placeholder="自定义标签"
							className="flex-1 rounded-full bg-surface-container-lowest px-4 py-2 text-sm"
						/>
						<button
							type="button"
							onClick={addCustomTag}
							className="rounded-full bg-primary-fixed px-4 text-primary text-sm"
						>
							添加
						</button>
					</div>
				</div>

				<div className="soft-shadow space-y-3 rounded-xl bg-surface-container-lowest p-4">
					<label className="flex items-center justify-between">
						<span className="font-semibold text-on-surface text-sm">
							标记为重要时刻
						</span>
						<input
							type="checkbox"
							checked={isMilestone}
							onChange={(e) => setIsMilestone(e.target.checked)}
							className="h-5 w-5 accent-primary"
						/>
					</label>
					{isMilestone && (
						<div className="flex flex-wrap gap-2">
							{MILESTONE_EVENTS.map((m) => (
								<button
									key={m}
									type="button"
									onClick={() => setMilestoneName(m)}
									className={`rounded-full px-3 py-1.5 text-sm ${milestoneName === m ? "bg-primary text-white" : "bg-surface-container-low text-on-surface-variant"}`}
								>
									{m}
								</button>
							))}
							<input
								value={milestoneName}
								onChange={(e) => setMilestoneName(e.target.value)}
								placeholder="或自定义事件名称"
								className="w-full rounded-full bg-surface-container-low px-4 py-2 text-sm"
							/>
						</div>
					)}
				</div>

				{error && <p className="text-destructive text-sm">{error}</p>}
			</form>
		</div>
	);
}

function KeptMediaGrid({
	ids,
	onRemove,
}: {
	ids: string[];
	onRemove: (id: string) => void;
}) {
	const { data } = useQuery(trpc.media.getAccessUrls.queryOptions({ ids }));
	return (
		<div className="grid grid-cols-3 gap-2">
			{(data ?? []).map((m) => (
				<div
					key={m.id}
					className="relative aspect-square overflow-hidden rounded-xl bg-surface-container"
				>
					<img
						src={m.thumbnailUrl ?? m.url}
						alt=""
						className="h-full w-full object-cover"
					/>
					<button
						type="button"
						aria-label="移除"
						onClick={() => onRemove(m.id)}
						className="absolute top-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-on-background/50 text-white"
					>
						<span className="material-symbols-outlined text-[16px]">close</span>
					</button>
				</div>
			))}
		</div>
	);
}
