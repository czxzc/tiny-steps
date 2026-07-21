import { useMutation } from "@tanstack/react-query";
import type { AppRouter } from "@tiny-steps/api/routers/index";
import type { inferRouterOutputs } from "@trpc/server";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { queryClient, trpc } from "../utils/trpc";

export type VaccineRecordDTO =
	inferRouterOutputs<AppRouter>["vaccine"]["list"][number];

const formSchema = z.object({
	vaccineName: z
		.string()
		.trim()
		.min(1, "请输入疫苗名称")
		.max(60, "疫苗名称最多 60 个字符"),
	vaccinationDate: z.string().min(1, "请选择接种日期"),
	location: z.string().trim().max(60, "地点最多 60 个字符").optional(),
	batchNo: z.string().trim().max(60, "批次号最多 60 个字符").optional(),
	nextDate: z.string().optional(),
	note: z.string().trim().max(500, "备注最多 500 个字符").optional(),
});

type FieldErrors = Partial<Record<keyof z.infer<typeof formSchema>, string>>;

/** 本地日历日 YYYY-MM-DD（不用 toISOString，避免 UTC 时区偏移）。 */
function localTodayISO() {
	const n = new Date();
	return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

/** DB date 值 → input[type=date] 的 YYYY-MM-DD。 */
function toDateInput(value: string | Date | null | undefined) {
	if (!value) return "";
	// 全链路 date-only：字符串直接取前 10 位；Date 按 UTC 分量格式化，避免跨日偏移。
	if (typeof value === "string") return value.slice(0, 10);
	return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}-${String(value.getUTCDate()).padStart(2, "0")}`;
}

type Props = {
	babyId: string;
	/** 传入则为编辑模式，否则新增。 */
	record?: VaccineRecordDTO | null;
	onClose: () => void;
};

const inputClass =
	"soft-shadow w-full rounded-xl bg-surface-container-lowest p-4 text-on-surface placeholder:text-text-soft focus:outline-none focus:ring-1 focus:ring-primary";
const labelClass =
	"block px-1 font-semibold text-primary text-xs tracking-wide";

export function VaccineFormDialog({ babyId, record, onClose }: Props) {
	const isEdit = !!record;

	const [vaccineName, setVaccineName] = useState("");
	const [vaccinationDate, setVaccinationDate] = useState("");
	const [location, setLocation] = useState("");
	const [batchNo, setBatchNo] = useState("");
	const [nextDate, setNextDate] = useState("");
	const [note, setNote] = useState("");
	const [errors, setErrors] = useState<FieldErrors>({});

	useEffect(() => {
		if (!record) return;
		setVaccineName(record.vaccineName);
		setVaccinationDate(toDateInput(record.vaccinationDate));
		setLocation(record.location ?? "");
		setBatchNo(record.batchNo ?? "");
		setNextDate(toDateInput(record.nextDate));
		setNote(record.note ?? "");
	}, [record]);

	const invalidate = () => {
		queryClient.invalidateQueries({
			queryKey: trpc.vaccine.list.queryKey(),
		});
		queryClient.invalidateQueries({
			queryKey: trpc.vaccine.upcoming.queryKey(),
		});
	};

	const createMut = useMutation(
		trpc.vaccine.create.mutationOptions({
			onSuccess: () => {
				invalidate();
				toast.success("疫苗记录已添加");
				onClose();
			},
			onError: (e) => toast.error(e.message ?? "添加失败，请重试"),
		}),
	);

	const updateMut = useMutation(
		trpc.vaccine.update.mutationOptions({
			onSuccess: () => {
				invalidate();
				toast.success("已保存修改");
				onClose();
			},
			onError: (e) => toast.error(e.message ?? "保存失败，请重试"),
		}),
	);

	const submitting = createMut.isPending || updateMut.isPending;

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (submitting) return;
		const parsed = formSchema.safeParse({
			vaccineName,
			vaccinationDate,
			location: location || undefined,
			batchNo: batchNo || undefined,
			nextDate: nextDate || undefined,
			note: note || undefined,
		});
		if (!parsed.success) {
			const flat = z.flattenError(parsed.error).fieldErrors;
			setErrors({
				vaccineName: flat.vaccineName?.[0],
				vaccinationDate: flat.vaccinationDate?.[0],
				location: flat.location?.[0],
				batchNo: flat.batchNo?.[0],
				nextDate: flat.nextDate?.[0],
				note: flat.note?.[0],
			});
			return;
		}
		setErrors({});
		const d = parsed.data;
		const payload = {
			vaccineName: d.vaccineName,
			vaccinationDate: d.vaccinationDate,
			location: d.location ?? null,
			batchNo: d.batchNo ?? null,
			nextDate: d.nextDate ?? null,
			note: d.note ?? null,
			today: localTodayISO(),
		};
		if (isEdit && record) {
			updateMut.mutate({ id: record.id, ...payload });
		} else {
			createMut.mutate({ babyId, ...payload });
		}
	};

	return (
		<div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 sm:items-center">
			<button
				type="button"
				className="absolute inset-0 cursor-default"
				aria-label="关闭"
				onClick={onClose}
			/>
			<div className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-background p-5 sm:rounded-3xl">
				<div className="mb-4 flex items-center justify-between">
					<h2 className="font-semibold text-[18px] text-primary">
						{isEdit ? "编辑疫苗记录" : "添加疫苗记录"}
					</h2>
					<button
						type="button"
						onClick={onClose}
						className="rounded-full p-2 hover:bg-surface-container-low"
						aria-label="关闭"
					>
						<span className="material-symbols-outlined text-text-soft">
							close
						</span>
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-5" noValidate>
					<div className="space-y-2">
						<label htmlFor="vaccineName" className={labelClass}>
							疫苗名称
						</label>
						<input
							id="vaccineName"
							type="text"
							value={vaccineName}
							onChange={(e) => setVaccineName(e.target.value)}
							placeholder="如：乙肝疫苗（第一剂）"
							className={inputClass}
							aria-invalid={!!errors.vaccineName}
						/>
						{errors.vaccineName && (
							<p className="px-1 text-destructive text-sm">
								{errors.vaccineName}
							</p>
						)}
					</div>

					<div className="space-y-2">
						<label htmlFor="vaccinationDate" className={labelClass}>
							接种日期
						</label>
						<input
							id="vaccinationDate"
							type="date"
							value={vaccinationDate}
							max={localTodayISO()}
							onChange={(e) => setVaccinationDate(e.target.value)}
							className={inputClass}
							aria-invalid={!!errors.vaccinationDate}
						/>
						{errors.vaccinationDate && (
							<p className="px-1 text-destructive text-sm">
								{errors.vaccinationDate}
							</p>
						)}
					</div>

					<div className="flex gap-3">
						<div className="flex-1 space-y-2">
							<label htmlFor="location" className={labelClass}>
								接种地点（选填）
							</label>
							<input
								id="location"
								type="text"
								value={location}
								onChange={(e) => setLocation(e.target.value)}
								placeholder="选填"
								className={inputClass}
								aria-invalid={!!errors.location}
							/>
							{errors.location && (
								<p className="px-1 text-destructive text-sm">
									{errors.location}
								</p>
							)}
						</div>
						<div className="flex-1 space-y-2">
							<label htmlFor="batchNo" className={labelClass}>
								批次号（选填）
							</label>
							<input
								id="batchNo"
								type="text"
								value={batchNo}
								onChange={(e) => setBatchNo(e.target.value)}
								placeholder="选填"
								className={inputClass}
								aria-invalid={!!errors.batchNo}
							/>
							{errors.batchNo && (
								<p className="px-1 text-destructive text-sm">
									{errors.batchNo}
								</p>
							)}
						</div>
					</div>

					<div className="space-y-2">
						<label htmlFor="nextDate" className={labelClass}>
							下次接种时间（选填）
						</label>
						<input
							id="nextDate"
							type="date"
							value={nextDate}
							onChange={(e) => setNextDate(e.target.value)}
							className={inputClass}
							aria-invalid={!!errors.nextDate}
						/>
						{errors.nextDate && (
							<p className="px-1 text-destructive text-sm">{errors.nextDate}</p>
						)}
					</div>

					<div className="space-y-2">
						<label htmlFor="note" className={labelClass}>
							备注（选填）
						</label>
						<textarea
							id="note"
							value={note}
							onChange={(e) => setNote(e.target.value)}
							placeholder="选填"
							rows={2}
							className={inputClass}
							aria-invalid={!!errors.note}
						/>
						{errors.note && (
							<p className="px-1 text-destructive text-sm">{errors.note}</p>
						)}
					</div>

					<div className="flex gap-3 pt-2">
						<button
							type="button"
							onClick={onClose}
							className="soft-shadow flex h-12 flex-1 items-center justify-center rounded-full bg-surface-container-low font-semibold text-on-surface"
						>
							取消
						</button>
						<button
							type="submit"
							disabled={submitting}
							className="soft-shadow flex h-12 flex-[2] items-center justify-center rounded-full bg-primary font-semibold text-white disabled:opacity-60"
						>
							{submitting ? "保存中…" : isEdit ? "保存修改" : "添加"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
