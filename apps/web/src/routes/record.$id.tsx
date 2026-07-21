import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import Loader from "@/components/loader";
import { queryClient, trpc } from "../utils/trpc";
import type { Route } from "./+types/record.$id";

export function meta(_: Route.MetaArgs) {
	return [{ title: "成长日记详情 - 宝宝记" }];
}

function formatCnDate(d: string | Date) {
	const dt = new Date(d);
	return `${dt.getUTCFullYear()}年${String(dt.getUTCMonth() + 1).padStart(2, "0")}月${String(dt.getUTCDate()).padStart(2, "0")}日`;
}

export default function RecordDetail() {
	const { id = "" } = useParams();
	const navigate = useNavigate();
	const [confirmDelete, setConfirmDelete] = useState(false);

	const {
		data: record,
		isLoading,
		isError,
	} = useQuery(trpc.record.get.queryOptions({ id }));

	const deleteMut = useMutation(
		trpc.record.delete.mutationOptions({
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: trpc.record.get.queryKey() });
				toast.success("记录已删除");
				navigate(-1);
			},
			onError: (e) => toast.error(e.message ?? "删除失败，请重试"),
		}),
	);

	if (isLoading) {
		return (
			<div className="grid min-h-dvh place-items-center bg-background">
				<Loader />
			</div>
		);
	}
	if (isError || !record) {
		return (
			<div className="grid min-h-dvh place-items-center bg-background p-6 text-center text-text-soft">
				记录不存在或无权访问
			</div>
		);
	}

	return (
		<div className="flex min-h-dvh flex-col bg-background pb-10">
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
				<div className="flex items-center gap-1">
					<button
						type="button"
						onClick={() => navigate(`/record/new?id=${record.id}`)}
						aria-label="编辑"
						className="p-2 text-primary"
					>
						<span className="material-symbols-outlined">edit</span>
					</button>
					<button
						type="button"
						onClick={() => setConfirmDelete(true)}
						aria-label="删除"
						className="p-2 text-coral-warm"
					>
						<span className="material-symbols-outlined">delete</span>
					</button>
				</div>
			</header>

			<main className="space-y-5 px-5 py-5">
				<div className="flex items-center gap-3">
					<span className="text-sm text-text-soft">
						{formatCnDate(record.recordDate)}
					</span>
					<span className="rounded-full bg-primary-fixed px-2.5 py-0.5 text-primary text-xs">
						{record.age.months}
					</span>
					{record.isMilestone && (
						<span className="inline-flex items-center gap-1 rounded-full bg-butter-glow px-2.5 py-0.5 text-tertiary text-xs">
							<span className="material-symbols-outlined text-[14px]">
								star
							</span>
							{record.milestoneName}
						</span>
					)}
				</div>

				{record.media.length > 0 && (
					<div className="grid grid-cols-2 gap-2">
						{record.media.map((m) =>
							m.type === "video" ? (
								// biome-ignore lint/a11y/useMediaCaption: 用户上传的视频无字幕轨道
								<video
									key={m.id}
									src={m.url}
									controls
									playsInline
									className="aspect-square w-full rounded-2xl bg-black object-cover"
								/>
							) : (
								<img
									key={m.id}
									src={m.url}
									alt=""
									className="aspect-square w-full rounded-2xl object-cover"
								/>
							),
						)}
					</div>
				)}

				{record.content && (
					<p className="whitespace-pre-wrap text-base text-on-surface leading-7">
						{record.content}
					</p>
				)}

				{record.tags.length > 0 && (
					<div className="flex flex-wrap gap-2">
						{record.tags.map((t) => (
							<span
								key={t}
								className="rounded-full bg-surface-container-low px-3 py-1 text-on-surface-variant text-sm"
							>
								#{t}
							</span>
						))}
					</div>
				)}
			</main>

			{confirmDelete && (
				<div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 px-6">
					<div className="w-full max-w-sm rounded-3xl bg-surface-container-lowest p-6">
						<h3 className="mb-2 text-center font-semibold text-lg text-on-surface">
							删除这条记录？
						</h3>
						<p className="mb-6 text-center text-sm text-text-soft">
							删除后无法恢复。
						</p>
						<div className="flex flex-col gap-3">
							<button
								type="button"
								disabled={deleteMut.isPending}
								onClick={() => deleteMut.mutate({ id: record.id })}
								className="w-full rounded-full bg-error py-3 font-semibold text-on-error disabled:opacity-60"
							>
								{deleteMut.isPending ? "删除中…" : "确认删除"}
							</button>
							<button
								type="button"
								disabled={deleteMut.isPending}
								onClick={() => setConfirmDelete(false)}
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
