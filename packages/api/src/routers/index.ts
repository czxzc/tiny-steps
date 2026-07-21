import { protectedProcedure, publicProcedure, router } from "../index";
import { babyRouter } from "./baby";
import { dashboardRouter } from "./dashboard";
import { mediaRouter } from "./media";
import { metricRouter } from "./metric";
import { recordRouter } from "./record";
import { vaccineRouter } from "./vaccine";

export const appRouter = router({
	healthCheck: publicProcedure.query(() => {
		return "OK";
	}),
	me: protectedProcedure.query(({ ctx }) => {
		return ctx.user;
	}),
	baby: babyRouter,
	dashboard: dashboardRouter,
	media: mediaRouter,
	metric: metricRouter,
	record: recordRouter,
	vaccine: vaccineRouter,
});
export type AppRouter = typeof appRouter;
