import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import BottomNav from "@/components/bottom-nav";
import Loader from "@/components/loader";
import { VaccineDeleteDialog } from "@/components/vaccine-delete-dialog";
import {
	VaccineFormDialog,
	type VaccineRecordDTO,
} from "@/components/vaccine-form-dialog";
import { useCurrentBaby } from "../lib/current-baby";
import { trpc } from "../utils/trpc";
import type { Route } from "./+types/vaccines";

export function meta(_: Route.MetaArgs) {
	return [
		{ title: "疫苗接种记录 - 宝宝记" },
		{ name: "description", content: "宝宝的疫苗接种记录与待接种提醒" },
	];
}

/** 本地日历日 YYYY-MM-DD，传给后端做「今天」边界与月龄计算。 */
function localTodayISO() {
	const n = new Date();
	return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

function formatDate(value: string | Date) {
	const d = new Date(value);
	return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
}

type Tab = "done" | "upcoming";

type DialogState =
	| { type: "create" }
	| { type: "edit"; record: VaccineRecordDTO }
	| { type: "delete"; record: VaccineRecordDTO }
	| null;

export default function Vaccines() {
	const { currentBaby, isLoading } = useCurrentBaby();
	const [tab, setTab] = useState<Tab>("done");
	const [dialog, setDialog] = useState<DialogState>(null);

	const babyId = currentBaby?.id ?? "";
	const today = localTodayISO();

	const listQuery = useQuery({
		...trpc.vaccine.list.queryOptions({ babyId, today }),
		enabled: !!babyId,
	});
	const upcomingQuery = useQuery({
		...trpc.vaccine.upcoming.queryOptions({ babyId, today }),
		enabled: !!babyId,
	});

	// 加载中：先展示 loader，避免当前宝宝未就绪时 babyId 为空、误触发创建。
	if (isLoading) {
		return (
			<>
				<Header />
				<main className="grid min-h-[70dvh] place-items-center px-container-padding pt-20 pb-32">
					<Loader />
				</main>
				<BottomNav />
			</>
		);
	}

	// 无当前宝宝：空状态引导创建。
	if (!currentBaby) {
		return (
			<>
				<Header />
				<main className="flex min-h-[70dvh] flex-col items-center justify-center px-container-padding pt-20 pb-32 text-center">
					<div className="mb-4 grid h-20 w-20 place-items-center rounded-full bg-primary-container">
						<span className="material-symbols-outlined text-[40px] text-on-primary-container">
							vaccines
						</span>
					</div>
					<h2 className="mb-2 font-headline-md text-headline-md-mobile text-on-surface">
						还没有宝宝档案
					</h2>
					<p className="mb-6 text-sm text-text-soft">
						创建宝宝档案后即可记录疫苗接种
					</p>
					<Link
						to="/baby/new"
						className="soft-shadow flex h-12 items-center justify-center rounded-full bg-primary px-8 font-semibold text-white"
					>
						创建宝宝档案
					</Link>
				</main>
				<BottomNav />
			</>
		);
	}

	const doneRecords = listQuery.data ?? [];
	const upcomingRecords = upcomingQuery.data ?? [];

	return (
		<>
			<Header />
			<main className="px-container-padding pt-20 pb-32">
				{/* Tabs */}
				<div className="mb-section-margin flex rounded-full bg-surface-container-low p-1">
					<TabButton
						active={tab === "done"}
						onClick={() => setTab("done")}
						label={`已接种${doneRecords.length ? ` (${doneRecords.length})` : ""}`}
					/>
					<TabButton
						active={tab === "upcoming"}
						onClick={() => setTab("upcoming")}
						label={`待接种${upcomingRecords.length ? ` (${upcomingRecords.length})` : ""}`}
					/>
				</div>

				{tab === "done" ? (
					<DoneList
						records={doneRecords}
						loading={listQuery.isLoading}
						onEdit={(record) => setDialog({ type: "edit", record })}
						onDelete={(record) => setDialog({ type: "delete", record })}
					/>
				) : (
					<UpcomingList
						records={upcomingRecords}
						loading={upcomingQuery.isLoading}
						onEdit={(record) => setDialog({ type: "edit", record })}
					/>
				)}
			</main>

			{/* FAB */}
			<button
				type="button"
				onClick={() => setDialog({ type: "create" })}
				className="active-scale fixed right-container-padding bottom-24 z-50 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-[0_8px_24px_rgba(74,100,88,0.3)]"
				aria-label="添加接种记录"
			>
				<span className="material-symbols-outlined text-[32px]">add</span>
			</button>

			<BottomNav />

			{dialog?.type === "create" && (
				<VaccineFormDialog babyId={babyId} onClose={() => setDialog(null)} />
			)}
			{dialog?.type === "edit" && (
				<VaccineFormDialog
					babyId={babyId}
					record={dialog.record}
					onClose={() => setDialog(null)}
				/>
			)}
			{dialog?.type === "delete" && (
				<VaccineDeleteDialog
					recordId={dialog.record.id}
					recordName={dialog.record.vaccineName}
					onClose={() => setDialog(null)}
				/>
			)}
		</>
	);
}

function Header() {
	return (
		<header className="fixed top-0 z-40 flex h-14 w-full items-center justify-center bg-surface px-container-padding">
			<h1 className="font-headline-md text-headline-md-mobile text-primary">
				疫苗接种记录
			</h1>
		</header>
	);
}

function TabButton({
	active,
	onClick,
	label,
}: {
	active: boolean;
	onClick: () => void;
	label: string;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={`flex-1 rounded-full py-2.5 font-semibold text-sm transition-colors ${
				active
					? "bg-primary text-white shadow-[0_2px_8px_rgba(74,100,88,0.2)]"
					: "text-text-soft"
			}`}
		>
			{label}
		</button>
	);
}

function DoneList({
	records,
	loading,
	onEdit,
	onDelete,
}: {
	records: VaccineRecordDTO[];
	loading: boolean;
	onEdit: (r: VaccineRecordDTO) => void;
	onDelete: (r: VaccineRecordDTO) => void;
}) {
	if (loading) {
		return <p className="py-16 text-center text-sm text-text-soft">加载中…</p>;
	}
	if (records.length === 0) {
		return (
			<EmptyState
				icon="vaccines"
				title="还没有接种记录"
				desc="点击右下角按钮添加第一条疫苗记录"
			/>
		);
	}
	return (
		<div className="space-y-4">
			{records.map((record) => (
				<div
					key={record.id}
					className="rounded-2xl bg-white p-4 shadow-[0_4px_12px_rgba(152,180,166,0.08)]"
				>
					<div className="mb-2 flex items-start justify-between gap-2">
						<h3 className="font-headline-md text-headline-md-mobile text-on-surface">
							{record.vaccineName}
						</h3>
						<span className="ml-2 flex-shrink-0 rounded-full bg-primary-fixed px-2 py-0.5 font-label-caps text-[10px] text-on-primary-fixed-variant">
							{record.age.months}
						</span>
					</div>
					<div className="space-y-2">
						<InfoRow icon="event" text={formatDate(record.vaccinationDate)} />
						{record.location && (
							<InfoRow icon="location_on" text={record.location} />
						)}
						{record.batchNo && (
							<InfoRow icon="qr_code_2" text={`批次 ${record.batchNo}`} />
						)}
						{record.note && <InfoRow icon="notes" text={record.note} />}
					</div>
					<div className="mt-3 flex justify-end gap-2 border-outline-variant/40 border-t pt-3">
						<button
							type="button"
							onClick={() => onEdit(record)}
							className="flex items-center gap-1 rounded-full px-3 py-1.5 text-primary text-sm hover:bg-surface-container-low"
						>
							<span className="material-symbols-outlined text-[18px]">
								edit
							</span>
							编辑
						</button>
						<button
							type="button"
							onClick={() => onDelete(record)}
							className="flex items-center gap-1 rounded-full px-3 py-1.5 text-destructive text-sm hover:bg-destructive/10"
						>
							<span className="material-symbols-outlined text-[18px]">
								delete
							</span>
							删除
						</button>
					</div>
				</div>
			))}
		</div>
	);
}

type UpcomingRecord = VaccineRecordDTO & { daysUntil: number };

function UpcomingList({
	records,
	loading,
	onEdit,
}: {
	records: UpcomingRecord[];
	loading: boolean;
	onEdit: (r: VaccineRecordDTO) => void;
}) {
	if (loading) {
		return <p className="py-16 text-center text-sm text-text-soft">加载中…</p>;
	}
	if (records.length === 0) {
		return (
			<EmptyState
				icon="event_available"
				title="暂无待接种提醒"
				desc="为疫苗记录填写「下次接种时间」后会在这里提醒"
			/>
		);
	}
	return (
		<div className="space-y-4">
			{records.map((record) => (
				<button
					type="button"
					key={record.id}
					onClick={() => onEdit(record)}
					className="active-scale w-full rounded-2xl border border-outline-variant border-dashed bg-white/60 p-4 text-left"
				>
					<div className="flex items-start justify-between gap-2">
						<h3 className="font-headline-md text-headline-md-mobile text-on-surface">
							{record.vaccineName}
						</h3>
						<span className="ml-2 flex-shrink-0 rounded-full bg-tertiary-fixed px-2 py-0.5 font-label-caps text-[10px] text-on-tertiary-fixed-variant">
							{record.daysUntil === 0 ? "就是今天" : `${record.daysUntil} 天后`}
						</span>
					</div>
					<div className="mt-2 space-y-2">
						{record.nextDate && (
							<InfoRow icon="schedule" text={formatDate(record.nextDate)} />
						)}
						{record.location && (
							<InfoRow icon="location_on" text={record.location} />
						)}
					</div>
				</button>
			))}
		</div>
	);
}

function InfoRow({ icon, text }: { icon: string; text: string }) {
	return (
		<div className="flex items-center gap-2 text-text-soft">
			<span className="material-symbols-outlined text-[16px]">{icon}</span>
			<span className="text-body-md">{text}</span>
		</div>
	);
}

function EmptyState({
	icon,
	title,
	desc,
}: {
	icon: string;
	title: string;
	desc: string;
}) {
	return (
		<div className="flex flex-col items-center justify-center py-16 text-center">
			<div className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-surface-container-low">
				<span className="material-symbols-outlined text-[32px] text-text-soft">
					{icon}
				</span>
			</div>
			<h3 className="mb-1 font-semibold text-on-surface">{title}</h3>
			<p className="text-sm text-text-soft">{desc}</p>
		</div>
	);
}
