import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { useCurrentBaby } from "../lib/current-baby";
import { queryClient, trpc } from "../utils/trpc";

const genderLabel: Record<string, string> = {
	male: "小王子",
	female: "小公主",
	other: "宝宝",
};

export default function CurrentBabyCard() {
	const { currentBaby } = useCurrentBaby();
	const [confirmOpen, setConfirmOpen] = useState(false);

	const deleteMut = useMutation(
		trpc.baby.delete.mutationOptions({
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: trpc.baby.list.queryKey() });
				toast.success("宝宝档案已删除");
				setConfirmOpen(false);
			},
			onError: (e) => toast.error(e.message ?? "删除失败，请重试"),
		}),
	);

	if (!currentBaby) {
		return (
			<div className="soft-shadow rounded-2xl bg-surface-container-lowest p-6 text-center">
				<p className="mb-3 text-sm text-text-soft">还没有宝宝档案</p>
				<Link to="/baby/new" className="font-semibold text-primary text-sm">
					＋ 创建第一个宝宝档案
				</Link>
			</div>
		);
	}

	return (
		<div className="soft-shadow rounded-2xl bg-surface-container-lowest p-5">
			<div className="flex items-center gap-4">
				<div className="grid h-14 w-14 place-items-center rounded-full bg-primary-fixed text-primary text-xl">
					{currentBaby.name[0]}
				</div>
				<div className="flex-1">
					<h3 className="font-semibold text-lg text-on-surface">
						{currentBaby.name}
					</h3>
					<p className="text-sm text-text-soft">
						{genderLabel[currentBaby.gender]} · {currentBaby.age.full}
					</p>
				</div>
			</div>

			<div className="mt-4 flex gap-3">
				<Link
					to={`/baby/new?id=${currentBaby.id}`}
					className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-primary py-2.5 text-primary text-sm"
				>
					<span className="material-symbols-outlined text-[18px]">edit</span>
					编辑档案
				</Link>
				<button
					type="button"
					onClick={() => setConfirmOpen(true)}
					className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-coral-warm py-2.5 text-coral-warm text-sm"
				>
					<span className="material-symbols-outlined text-[18px]">delete</span>
					删除档案
				</button>
			</div>

			{confirmOpen && (
				<div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
					<button
						type="button"
						aria-label="关闭"
						className="absolute inset-0 cursor-default bg-on-background/40 backdrop-blur-sm"
						onClick={() => !deleteMut.isPending && setConfirmOpen(false)}
					/>
					<div className="soft-shadow relative w-full max-w-sm rounded-3xl bg-surface-bright p-7">
						<h3 className="mb-3 text-center font-semibold text-xl">
							删除「{currentBaby.name}」的档案？
						</h3>
						<p className="mb-7 text-center text-sm text-text-soft">
							删除后该宝宝的成长记录、成长指标、疫苗等相关数据将一并删除，且无法恢复。
						</p>
						<div className="flex flex-col gap-3">
							<button
								type="button"
								disabled={deleteMut.isPending}
								onClick={() => deleteMut.mutate({ id: currentBaby.id })}
								className="w-full rounded-full bg-error py-3.5 text-base text-on-error disabled:opacity-60"
							>
								{deleteMut.isPending ? "删除中…" : "确认删除"}
							</button>
							<button
								type="button"
								disabled={deleteMut.isPending}
								onClick={() => setConfirmOpen(false)}
								className="w-full rounded-full py-3.5 text-base text-on-surface"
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
