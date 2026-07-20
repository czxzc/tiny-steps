import { useState } from "react";
import { Link } from "react-router";
import { useCurrentBaby } from "../lib/current-baby";

const genderLabel: Record<string, string> = {
	male: "男宝",
	female: "女宝",
	other: "宝宝",
};

export default function BabySwitcher() {
	const { babies, currentBaby, setCurrentBaby, isLoading } = useCurrentBaby();
	const [open, setOpen] = useState(false);

	if (isLoading) {
		return (
			<div className="h-11 w-40 animate-pulse rounded-full bg-surface-container" />
		);
	}

	if (babies.length === 0) {
		return (
			<Link
				to="/baby/new"
				className="inline-flex h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-on-primary text-sm"
			>
				<span className="material-symbols-outlined text-[18px]">add</span>
				创建宝宝档案
			</Link>
		);
	}

	return (
		<div className="relative">
			<button
				type="button"
				aria-haspopup="listbox"
				aria-expanded={open}
				onClick={() => setOpen((o) => !o)}
				className="inline-flex h-11 items-center gap-2 rounded-full bg-surface-container-low px-4 text-on-surface"
			>
				<span className="grid h-7 w-7 place-items-center rounded-full bg-primary-fixed text-primary text-sm">
					{currentBaby?.name?.[0] ?? "宝"}
				</span>
				<span className="font-medium text-sm">
					{currentBaby?.name ?? "选择宝宝"}
				</span>
				<span className="material-symbols-outlined text-[18px] text-on-surface-variant">
					{open ? "expand_less" : "expand_more"}
				</span>
			</button>

			{open && (
				<>
					<button
						type="button"
						aria-label="关闭"
						className="fixed inset-0 z-10 cursor-default"
						onClick={() => setOpen(false)}
					/>
					<div className="absolute left-0 z-20 mt-2 w-60 overflow-hidden rounded-2xl bg-surface-bright shadow-lg">
						<ul className="max-h-72 overflow-y-auto py-1">
							{babies.map((b) => {
								const active = b.id === currentBaby?.id;
								return (
									<li key={b.id}>
										<button
											type="button"
											onClick={() => {
												setCurrentBaby(b.id);
												setOpen(false);
											}}
											className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-surface-container-low"
										>
											<span className="flex flex-col">
												<span className="text-on-surface text-sm">
													{b.name}
												</span>
												<span className="text-on-surface-variant text-xs">
													{genderLabel[b.gender]} · {b.age.months}
												</span>
											</span>
											{active && (
												<span className="material-symbols-outlined text-[18px] text-primary">
													check
												</span>
											)}
										</button>
									</li>
								);
							})}
						</ul>
						<Link
							to="/baby/new"
							onClick={() => setOpen(false)}
							className="flex items-center gap-1.5 border-surface-container border-t px-4 py-3 text-primary text-sm"
						>
							<span className="material-symbols-outlined text-[18px]">add</span>
							添加宝宝
						</Link>
					</div>
				</>
			)}
		</div>
	);
}
