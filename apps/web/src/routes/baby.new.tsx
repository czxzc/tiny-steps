import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import MediaUploader from "@/components/media-uploader";
import { useCurrentBaby } from "../lib/current-baby";
import { queryClient, trpc } from "../utils/trpc";
import type { Route } from "./+types/baby.new";

export function meta(_: Route.MetaArgs) {
	return [
		{ title: "宝宝档案 - 宝宝记" },
		{ name: "description", content: "为你的宝宝创建专属成长档案" },
	];
}

type Gender = "male" | "female" | "other";

const genderOptions: { value: Gender; label: string; icon: string }[] = [
	{ value: "male", label: "小王子", icon: "child_care" },
	{ value: "female", label: "小公主", icon: "face_3" },
	{ value: "other", label: "宝宝", icon: "child_friendly" },
];

const formSchema = z.object({
	name: z.string().trim().min(1, "请输入昵称").max(20, "昵称最多 20 个字符"),
	gender: z.enum(["male", "female", "other"], { message: "请选择性别" }),
	birthday: z.string().min(1, "请选择出生日期"),
	birthTime: z.string().optional(),
	birthHeight: z
		.union([
			z.literal(""),
			z.coerce
				.number()
				.min(10, "身高需在 10-150cm")
				.max(150, "身高需在 10-150cm"),
		])
		.optional(),
	birthWeight: z
		.union([
			z.literal(""),
			z.coerce
				.number()
				.min(0.5, "体重需在 0.5-20kg")
				.max(20, "体重需在 0.5-20kg"),
		])
		.optional(),
});

type FieldErrors = Partial<Record<keyof z.infer<typeof formSchema>, string>>;

// 本地日历日的 YYYY-MM-DD（不用 toISOString，避免 UTC+ 用户当天被 max 卡掉）
const todayISO = () => {
	const now = new Date();
	const y = now.getFullYear();
	const m = String(now.getMonth() + 1).padStart(2, "0");
	const d = String(now.getDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
};

export default function BabyNew() {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const editId = searchParams.get("id");
	const isEdit = !!editId;
	const { setCurrentBaby } = useCurrentBaby();

	const { data: existing } = useQuery({
		...trpc.baby.get.queryOptions({ id: editId ?? "" }),
		enabled: isEdit,
	});

	const [name, setName] = useState("");
	const [gender, setGender] = useState<Gender | "">("");
	const [birthday, setBirthday] = useState("");
	const [birthTime, setBirthTime] = useState("");
	const [birthHeight, setBirthHeight] = useState("");
	const [birthWeight, setBirthWeight] = useState("");
	const [avatarMediaId, setAvatarMediaId] = useState<string | undefined>(
		undefined,
	);
	const [avatarUploading, setAvatarUploading] = useState(false);
	const [errors, setErrors] = useState<FieldErrors>({});

	// 编辑模式：数据到达后回填。只按 editId 回填一次，避免 refetch（窗口聚焦/失效重取）
	// 覆盖用户尚未提交的输入。
	const hydratedIdRef = useRef<string | null>(null);
	useEffect(() => {
		if (!existing) return;
		if (hydratedIdRef.current === existing.id) return;
		hydratedIdRef.current = existing.id;
		setName(existing.name);
		setGender(existing.gender);
		setBirthday(new Date(existing.birthday).toISOString().slice(0, 10));
		setBirthTime(existing.birthTime ?? "");
		setBirthHeight(
			existing.birthHeight == null ? "" : String(existing.birthHeight),
		);
		setBirthWeight(
			existing.birthWeight == null ? "" : String(existing.birthWeight),
		);
	}, [existing]);

	const invalidateBabies = () => {
		queryClient.invalidateQueries({ queryKey: trpc.baby.list.queryKey() });
		if (editId) {
			queryClient.invalidateQueries({
				queryKey: trpc.baby.get.queryKey({ id: editId }),
			});
		}
	};

	const createMut = useMutation(
		trpc.baby.create.mutationOptions({
			onSuccess: (baby) => {
				invalidateBabies();
				setCurrentBaby(baby.id);
				toast.success("宝宝档案已创建");
				// 跳到 /profile（已渲染当前宝宝），而非仍是占位数据的首页（首页数据联动在 feature 8）
				navigate("/profile", { replace: true });
			},
			onError: (e) => toast.error(e.message ?? "创建失败，请重试"),
		}),
	);

	const updateMut = useMutation(
		trpc.baby.update.mutationOptions({
			onSuccess: () => {
				invalidateBabies();
				toast.success("已保存修改");
				navigate(-1);
			},
			onError: (e) => toast.error(e.message ?? "保存失败，请重试"),
		}),
	);

	const submitting = createMut.isPending || updateMut.isPending;

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (submitting) return;
		if (avatarUploading) {
			toast.error("请等待头像上传完成");
			return;
		}
		const parsed = formSchema.safeParse({
			name,
			gender,
			birthday,
			birthTime: birthTime || undefined,
			birthHeight,
			birthWeight,
		});
		if (!parsed.success) {
			const flat = z.flattenError(parsed.error).fieldErrors;
			setErrors({
				name: flat.name?.[0],
				gender: flat.gender?.[0],
				birthday: flat.birthday?.[0],
				birthHeight: flat.birthHeight?.[0],
				birthWeight: flat.birthWeight?.[0],
			});
			return;
		}
		setErrors({});
		const d = parsed.data;
		const payload = {
			name: d.name,
			gender: d.gender,
			birthday: d.birthday,
			today: todayISO(),
			avatarMediaId,
			birthTime: d.birthTime ?? null,
			birthHeight:
				d.birthHeight === "" || d.birthHeight === undefined
					? null
					: d.birthHeight,
			birthWeight:
				d.birthWeight === "" || d.birthWeight === undefined
					? null
					: d.birthWeight,
		};
		if (isEdit && editId) {
			updateMut.mutate({ id: editId, ...payload });
		} else {
			createMut.mutate(payload);
		}
	};

	const maxDate = useMemo(todayISO, []);

	return (
		<div className="flex min-h-dvh flex-col items-center bg-background">
			<header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between bg-surface px-5">
				<button
					type="button"
					onClick={() => navigate(-1)}
					className="rounded-full p-2 hover:bg-surface-container-low"
					aria-label="返回"
				>
					<span className="material-symbols-outlined text-primary">
						arrow_back
					</span>
				</button>
				<h1 className="font-semibold text-[18px] text-primary">
					{isEdit ? "编辑宝宝档案" : "创建宝宝档案"}
				</h1>
				<div className="w-10" />
			</header>

			<form
				onSubmit={handleSubmit}
				className="w-full max-w-md px-5 pt-6 pb-28"
				noValidate
			>
				<p className="mb-6 text-center text-sm text-text-soft">
					记录成长的每一刻，从这里开始
				</p>

				{/* 头像上传（选填）：仅传 avatarMediaId，服务端校验归属后写库 */}
				<div className="mb-8 flex flex-col items-center gap-3">
					{isEdit && existing?.avatarUrl && avatarMediaId === undefined && (
						<img
							src={existing.avatarUrl}
							alt="当前头像"
							className="soft-shadow h-24 w-24 rounded-full border-4 border-white object-cover"
						/>
					)}
					<div className="w-full max-w-[240px]">
						<MediaUploader
							maxImages={1}
							maxVideos={0}
							onChange={(ids) => setAvatarMediaId(ids[0])}
							onUploadingChange={setAvatarUploading}
						/>
					</div>
					<span className="text-text-soft text-xs">上传宝宝头像（选填）</span>
				</div>

				<div className="space-y-6">
					{/* 昵称 */}
					<div className="space-y-2">
						<label
							htmlFor="name"
							className="block px-1 font-semibold text-primary text-xs tracking-wide"
						>
							宝宝昵称
						</label>
						<input
							id="name"
							type="text"
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder="给宝宝起个好听的名字"
							className="soft-shadow w-full rounded-xl bg-surface-container-lowest p-4 text-on-surface placeholder:text-text-soft focus:outline-none focus:ring-1 focus:ring-primary"
							aria-invalid={!!errors.name}
						/>
						{errors.name && (
							<p className="px-1 text-destructive text-sm">{errors.name}</p>
						)}
					</div>

					{/* 性别 */}
					<div className="space-y-2">
						<span className="block px-1 font-semibold text-primary text-xs tracking-wide">
							性别
						</span>
						<div className="flex gap-3">
							{genderOptions.map((opt) => (
								<button
									key={opt.value}
									type="button"
									onClick={() => setGender(opt.value)}
									className={`soft-shadow flex flex-1 flex-col items-center gap-1 rounded-xl border-2 bg-surface-container-lowest py-3 ${gender === opt.value ? "border-primary bg-primary-fixed" : "border-transparent"}`}
								>
									<span className="material-symbols-outlined text-primary">
										{opt.icon}
									</span>
									<span className="text-on-surface text-sm">{opt.label}</span>
								</button>
							))}
						</div>
						{errors.gender && (
							<p className="px-1 text-destructive text-sm">{errors.gender}</p>
						)}
					</div>

					{/* 出生日期 */}
					<div className="space-y-2">
						<label
							htmlFor="birthday"
							className="block px-1 font-semibold text-primary text-xs tracking-wide"
						>
							出生日期
						</label>
						<input
							id="birthday"
							type="date"
							value={birthday}
							max={maxDate}
							onChange={(e) => setBirthday(e.target.value)}
							className="soft-shadow w-full rounded-xl bg-surface-container-lowest p-4 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
							aria-invalid={!!errors.birthday}
						/>
						{errors.birthday ? (
							<p className="px-1 text-destructive text-sm">{errors.birthday}</p>
						) : (
							<p className="px-1 text-text-soft text-xs">用于计算宝宝月龄</p>
						)}
					</div>

					{/* 出生时间（可选） */}
					<div className="space-y-2">
						<label
							htmlFor="birthTime"
							className="block px-1 font-semibold text-primary text-xs tracking-wide"
						>
							出生时间（可选）
						</label>
						<input
							id="birthTime"
							type="time"
							value={birthTime}
							onChange={(e) => setBirthTime(e.target.value)}
							className="soft-shadow w-full rounded-xl bg-surface-container-lowest p-4 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
						/>
					</div>

					{/* 出生身高/体重（可选） */}
					<div className="flex gap-3">
						<div className="flex-1 space-y-2">
							<label
								htmlFor="birthHeight"
								className="block px-1 font-semibold text-primary text-xs tracking-wide"
							>
								出生身高 (cm)
							</label>
							<input
								id="birthHeight"
								type="number"
								inputMode="decimal"
								step="0.1"
								value={birthHeight}
								onChange={(e) => setBirthHeight(e.target.value)}
								placeholder="选填"
								className="soft-shadow w-full rounded-xl bg-surface-container-lowest p-4 text-on-surface placeholder:text-text-soft focus:outline-none focus:ring-1 focus:ring-primary"
								aria-invalid={!!errors.birthHeight}
							/>
							{errors.birthHeight && (
								<p className="px-1 text-destructive text-sm">
									{errors.birthHeight}
								</p>
							)}
						</div>
						<div className="flex-1 space-y-2">
							<label
								htmlFor="birthWeight"
								className="block px-1 font-semibold text-primary text-xs tracking-wide"
							>
								出生体重 (kg)
							</label>
							<input
								id="birthWeight"
								type="number"
								inputMode="decimal"
								step="0.1"
								value={birthWeight}
								onChange={(e) => setBirthWeight(e.target.value)}
								placeholder="选填"
								className="soft-shadow w-full rounded-xl bg-surface-container-lowest p-4 text-on-surface placeholder:text-text-soft focus:outline-none focus:ring-1 focus:ring-primary"
								aria-invalid={!!errors.birthWeight}
							/>
							{errors.birthWeight && (
								<p className="px-1 text-destructive text-sm">
									{errors.birthWeight}
								</p>
							)}
						</div>
					</div>
				</div>

				<div className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-md bg-background/80 p-5 backdrop-blur-md">
					<button
						type="submit"
						disabled={submitting || avatarUploading}
						className="soft-shadow flex h-14 w-full items-center justify-center rounded-full bg-primary font-semibold text-[18px] text-white disabled:opacity-60"
					>
						{submitting
							? "保存中…"
							: avatarUploading
								? "头像上传中…"
								: isEdit
									? "保存修改"
									: "完成创建"}
					</button>
				</div>
			</form>
		</div>
	);
}
