import { protectedProcedure, publicProcedure, router } from "../index";

export const appRouter = router({
	healthCheck: publicProcedure.query(() => {
		return "OK";
	}),
	me: protectedProcedure.query(({ ctx }) => {
		return ctx.user;
	}),
});
export type AppRouter = typeof appRouter;
