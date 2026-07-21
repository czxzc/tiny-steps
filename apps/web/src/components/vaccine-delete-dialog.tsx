import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryClient, trpc } from "../utils/trpc";

type Props = {
	recordId: string;
	recordName: string;
	onClose: () => void;
};

export function VaccineDeleteDialog({ recordId, recordName, onClose }: Props) {
	const deleteMut = useMutation(
		trpc.vaccine.delete.mutationOptions({
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: trpc.vaccine.list.queryKey(),
				});
				queryClient.invalidateQueries({
					queryKey: trpc.vaccine.upcoming.queryKey(),
				});
				toast.success("疫苗记录已删除");
				onClose();
			},
			onError: (e) => toast.error(e.message ?? "删除失败，请重试"),
		}),
	);

	return (
		<div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-5">
			<button
				type="button"
				className="absolute inset-0 cursor-default"
				aria-label="关闭"
				onClick={onClose}
			/>
			<div className="relative w-full max-w-sm rounded-3xl bg-background p-6">
				<div className="mb-4 flex flex-col items-center text-center">
					<div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-destructive/10">
						<span className="material-symbols-outlined text-destructive">
							delete
						</span>
					</div>
					<h2 className="font-semibold text-[18px] text-on-surface">
						删除疫苗记录
					</h2>
					<p className="mt-1 text-sm text-text-soft">
						确定要删除「{recordName}」吗？此操作无法撤销。
					</p>
				</div>
				<div className="flex gap-3">
					<button
						type="button"
						onClick={onClose}
						className="soft-shadow flex h-12 flex-1 items-center justify-center rounded-full bg-surface-container-low font-semibold text-on-surface"
					>
						取消
					</button>
					<button
						type="button"
						disabled={deleteMut.isPending}
						onClick={() => deleteMut.mutate({ id: recordId })}
						className="soft-shadow flex h-12 flex-1 items-center justify-center rounded-full bg-destructive font-semibold text-white disabled:opacity-60"
					>
						{deleteMut.isPending ? "删除中…" : "删除"}
					</button>
				</div>
			</div>
		</div>
	);
}
