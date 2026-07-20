import { describe, expect, it } from "vitest";

import { calcAge, formatAge } from "./age";

const d = (s: string) => new Date(`${s}T00:00:00Z`);

describe("calcAge", () => {
	it("出生当天 = 0 天 / 0 月龄", () => {
		const r = calcAge(d("2026-01-01"), d("2026-01-01"));
		expect(r).toMatchObject({
			ageDays: 0,
			ageMonths: 0,
			years: 0,
			months: 0,
			days: 0,
		});
		expect(r.isBeforeBirth).toBe(false);
	});

	it("6 个月 12 天", () => {
		const r = calcAge(d("2025-01-01"), d("2025-07-13"));
		expect(r).toMatchObject({ years: 0, months: 6, days: 12, ageMonths: 6 });
		expect(r.ageDays).toBe(193);
	});

	it("满 1 岁", () => {
		const r = calcAge(d("2024-03-10"), d("2025-03-10"));
		expect(r).toMatchObject({ years: 1, months: 0, days: 0, ageMonths: 12 });
	});

	it("跨月借位（生日在月末）", () => {
		// 1/31 → 3/1：整 1 个月 + 1 天（借用 2 月天数）
		const r = calcAge(d("2025-01-31"), d("2025-03-01"));
		expect(r).toMatchObject({ years: 0, months: 1, days: 1 });
	});

	it("闰年 2/29 出生，次年 2/28 视为满 1 岁（夹取语义）", () => {
		const r = calcAge(d("2024-02-29"), d("2025-02-28"));
		expect(r).toMatchObject({ years: 1, months: 0, ageMonths: 12 });
	});

	it("目标日期早于出生日期 → isBeforeBirth", () => {
		const r = calcAge(d("2026-01-01"), d("2025-12-31"));
		expect(r.isBeforeBirth).toBe(true);
		expect(r.ageDays).toBe(0);
	});
});

describe("formatAge", () => {
	it("三种格式", () => {
		const r = formatAge(d("2025-01-01"), d("2025-07-13"));
		expect(r.full).toBe("0岁6个月12天");
		expect(r.dayOfLife).toBe("出生第194天");
		expect(r.months).toBe("6月龄");
	});

	it("出生当天 = 出生第1天", () => {
		expect(formatAge(d("2026-01-01"), d("2026-01-01")).dayOfLife).toBe(
			"出生第1天",
		);
	});

	it("未出生占位", () => {
		const r = formatAge(d("2026-01-01"), d("2025-12-31"));
		expect(r.full).toBe("尚未出生");
	});
});
