import { getBabyById } from "@tiny-steps/db/queries/baby";
import { listMediaByRecordId } from "@tiny-steps/db/queries/media";
import { getRecentMetrics } from "@tiny-steps/db/queries/metric";
import { getLatestRecord } from "@tiny-steps/db/queries/record";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { protectedProcedure, router } from "../index";
import { calcAge, formatAge } from "../lib/age";
import { getAccessUrl } from "../lib/storage";

const todaySchema = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/)
	.refine((s) => {
		const dt = new Date(`${s}T00:00:00Z`);
		return !Number.isNaN(dt.getTime()) && s === dt.toISOString().slice(0, 10);
	}, "无效日期");

const SUMMARY_LEN = 60;

export const dashboardRouter = router({
	// 首页聚合：当前宝宝 + 最近记录 + 最近指标（环比）。单次 RPC，块级降级为 null。
	home: protectedProcedure
		.input(z.object({ babyId: z.uuid(), today: todaySchema.optional() }))
		.query(async ({ ctx, input }) => {
			const baby = await getBabyById(input.babyId, ctx.user.id);
			if (!baby) {
				throw new TRPCError({ code: "NOT_FOUND", message: "宝宝档案不存在" });
			}
			const at = input.today
				? new Date(`${input.today}T00:00:00Z`)
				: new Date();

			const [avatarUrl, record, metrics] = await Promise.all([
				baby.avatarStorageKey
					? getAccessUrl(baby.avatarStorageKey)
					: Promise.resolve(null),
				getLatestRecord(input.babyId, ctx.user.id),
				getRecentMetrics(input.babyId, ctx.user.id, 2),
			]);

			let latestRecord: {
				id: string;
				recordDate: Date;
				ageMonths: number;
				summary: string | null;
				coverUrl: string | null;
				isMilestone: boolean;
				milestoneName: string | null;
			} | null = null;
			if (record) {
				const media = await listMediaByRecordId(record.id, ctx.user.id);
				const cover = media[0];
				latestRecord = {
					id: record.id,
					recordDate: record.recordDate,
					ageMonths: calcAge(baby.birthday, record.recordDate).ageMonths,
					summary: record.content
						? record.content.length > SUMMARY_LEN
							? `${record.content.slice(0, SUMMARY_LEN)}…`
							: record.content
						: null,
					coverUrl: cover?.thumbnailKey
						? await getAccessUrl(cover.thumbnailKey)
						: null,
					isMilestone: record.isMilestone,
					milestoneName: record.milestoneName,
				};
			}

			let latestMetric: {
				measureDate: Date;
				height: number | null;
				weight: number | null;
				heightDelta: number | null;
				weightDelta: number | null;
				isFirst: boolean;
			} | null = null;
			const cur = metrics[0];
			const prev = metrics[1];
			if (cur) {
				const curH = cur.height === null ? null : Number(cur.height);
				const curW = cur.weight === null ? null : Number(cur.weight);
				const prevH = prev?.height == null ? null : Number(prev.height);
				const prevW = prev?.weight == null ? null : Number(prev.weight);
				latestMetric = {
					measureDate: cur.measureDate,
					height: curH,
					weight: curW,
					heightDelta:
						curH !== null && prevH !== null
							? Number((curH - prevH).toFixed(2))
							: null,
					weightDelta:
						curW !== null && prevW !== null
							? Number((curW - prevW).toFixed(2))
							: null,
					isFirst: !prev,
				};
			}

			return {
				baby: {
					id: baby.id,
					name: baby.name,
					gender: baby.gender,
					birthday: baby.birthday,
					avatarUrl,
					age: formatAge(baby.birthday, at),
				},
				latestRecord,
				latestMetric,
			};
		}),
});
