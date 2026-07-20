/**
 * 月龄计算（compute-on-read）。
 *
 * 所有计算按「日历日期」进行，忽略时分秒，用 UTC 年月日分量避免时区抖动。
 * 上层（baby.get/list）在读取时现算，改生日后展示自动更新，无需回写。
 */

export type AgeParts = {
	/** 出生至今的自然天数差（出生当天 = 0） */
	ageDays: number;
	/** 整月数（跨月按日历月递进） */
	ageMonths: number;
	years: number;
	months: number;
	days: number;
	/** 目标日期早于出生日期 */
	isBeforeBirth: boolean;
};

export type AgeDisplay = {
	/** `Y岁M个月D天` */
	full: string;
	/** `出生第N天`（出生当天为第 1 天） */
	dayOfLife: string;
	/** `M月龄` */
	months: string;
};

function toUTCDateOnly(d: Date): Date {
	return new Date(
		Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
	);
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** 在 base 上加 n 个自然月，目标月无对应日则夹取到该月最后一天（如 1/31 + 1月 = 2/28）。 */
function addMonthsClamped(base: Date, n: number): Date {
	const totalMonthIndex = base.getUTCMonth() + n;
	const y = base.getUTCFullYear() + Math.floor(totalMonthIndex / 12);
	const m = ((totalMonthIndex % 12) + 12) % 12;
	const maxDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
	const day = Math.min(base.getUTCDate(), maxDay);
	return new Date(Date.UTC(y, m, day));
}

export function calcAge(birthday: Date, at: Date = new Date()): AgeParts {
	const b = toUTCDateOnly(birthday);
	const now = toUTCDateOnly(at);

	if (now.getTime() < b.getTime()) {
		return {
			ageDays: 0,
			ageMonths: 0,
			years: 0,
			months: 0,
			days: 0,
			isBeforeBirth: true,
		};
	}

	const ageDays = Math.floor((now.getTime() - b.getTime()) / MS_PER_DAY);

	// 整月数：先按年月差估算，若加满该月数后越过 now 则回退一个月（夹取语义：
	// 2/29 出生的宝宝在非闰年 2/28 视为满整月）。
	let totalMonths =
		(now.getUTCFullYear() - b.getUTCFullYear()) * 12 +
		(now.getUTCMonth() - b.getUTCMonth());
	if (addMonthsClamped(b, totalMonths).getTime() > now.getTime()) {
		totalMonths -= 1;
	}
	const anchor = addMonthsClamped(b, totalMonths);
	const days = Math.floor((now.getTime() - anchor.getTime()) / MS_PER_DAY);

	const years = Math.floor(totalMonths / 12);
	const months = totalMonths % 12;

	return {
		ageDays,
		ageMonths: totalMonths,
		years,
		months,
		days,
		isBeforeBirth: false,
	};
}

export function formatAge(birthday: Date, at: Date = new Date()): AgeDisplay {
	const { ageDays, ageMonths, years, months, days, isBeforeBirth } = calcAge(
		birthday,
		at,
	);

	if (isBeforeBirth) {
		return { full: "尚未出生", dayOfLife: "尚未出生", months: "尚未出生" };
	}

	return {
		full: `${years}岁${months}个月${days}天`,
		dayOfLife: `出生第${ageDays + 1}天`,
		months: `${ageMonths}月龄`,
	};
}
