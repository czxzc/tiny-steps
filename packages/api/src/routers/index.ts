import { protectedProcedure, publicProcedure, router } from "../index";
import { babyRouter } from "./baby";
import { mediaRouter } from "./media";

export const appRouter = router({
	healthCheck: publicProcedure.query(() => {
		return "OK";
	}),
	me: protectedProcedure.query(({ ctx }) => {
		return ctx.user;
	}),
	baby: babyRouter,
	media: mediaRouter,
});
export type AppRouter = typeof appRouter;
