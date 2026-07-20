import { useQuery } from "@tanstack/react-query";
import type { AppRouter } from "@tiny-steps/api/routers/index";
import type { inferRouterOutputs } from "@trpc/server";
import {
	createContext,
	use,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from "react";
import { useLocation } from "react-router";
import { trpc } from "../utils/trpc";

export type BabyDTO = inferRouterOutputs<AppRouter>["baby"]["list"][number];

export const CURRENT_BABY_STORAGE_KEY = "tiny-steps:current-baby";
const STORAGE_KEY = CURRENT_BABY_STORAGE_KEY;

/** 客户端本地日历日 YYYY-MM-DD，传给后端算月龄，避免服务端 UTC 时区导致当天出生显示「尚未出生」。 */
function localTodayISO() {
	const n = new Date();
	return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}
const PUBLIC_PATHS = ["/login", "/register"];

type CurrentBabyValue = {
	babies: BabyDTO[];
	currentBabyId: string | null;
	currentBaby: BabyDTO | null;
	setCurrentBaby: (id: string) => void;
	isLoading: boolean;
};

const CurrentBabyContext = createContext<CurrentBabyValue | null>(null);

export function CurrentBabyProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const { pathname } = useLocation();
	const enabled = !PUBLIC_PATHS.includes(pathname);

	const {
		data: babies = [],
		isLoading,
		isFetching,
	} = useQuery({
		...trpc.baby.list.queryOptions({ today: localTodayISO() }),
		enabled,
	});

	const [currentBabyId, setCurrentBabyId] = useState<string | null>(() => {
		if (typeof window === "undefined") return null;
		return localStorage.getItem(STORAGE_KEY);
	});

	// 仅在列表「已结算」（非首载、非刷新中）后才校正持久化选择，避免加载/刷新窗口内
	// 用 babies=[] 或过期缓存把有效选择清掉/改掉（如刚创建的新宝宝尚未回流）。
	const settled = enabled && !isLoading && !isFetching;
	useEffect(() => {
		if (!settled) return;
		if (babies.length === 0) {
			if (currentBabyId !== null) {
				setCurrentBabyId(null);
				if (typeof window !== "undefined") localStorage.removeItem(STORAGE_KEY);
			}
			return;
		}
		const stillExists =
			currentBabyId && babies.some((b) => b.id === currentBabyId);
		if (!stillExists) {
			const first = babies[0].id;
			setCurrentBabyId(first);
			localStorage.setItem(STORAGE_KEY, first);
		}
	}, [settled, babies, currentBabyId]);

	const setCurrentBaby = useCallback((id: string) => {
		setCurrentBabyId(id);
		if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, id);
	}, []);

	const currentBaby = useMemo(
		() => babies.find((b) => b.id === currentBabyId) ?? null,
		[babies, currentBabyId],
	);

	const value = useMemo<CurrentBabyValue>(
		() => ({ babies, currentBabyId, currentBaby, setCurrentBaby, isLoading }),
		[babies, currentBabyId, currentBaby, setCurrentBaby, isLoading],
	);

	return <CurrentBabyContext value={value}>{children}</CurrentBabyContext>;
}

export function useCurrentBaby() {
	const ctx = use(CurrentBabyContext);
	if (!ctx) {
		throw new Error("useCurrentBaby 必须在 CurrentBabyProvider 内使用");
	}
	return ctx;
}
