import { QueryClientProvider } from "@tanstack/react-query";

import "./index.css";
import { Toaster } from "@tiny-steps/ui/components/sonner";
import {
	isRouteErrorResponse,
	Links,
	Meta,
	Outlet,
	redirect,
	Scripts,
	ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import Loader from "./components/loader";
import { ThemeProvider } from "./components/theme-provider";
import { CurrentBabyProvider } from "./lib/current-baby";
import { getSession } from "./utils/auth";
import { queryClient } from "./utils/trpc";

const PUBLIC_PATHS = ["/login", "/register"];

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
	const { pathname } = new URL(request.url);
	const normalized = pathname !== "/" ? pathname.replace(/\/+$/, "") : pathname;
	const isPublic = PUBLIC_PATHS.includes(normalized);
	let isAuthed = false;
	try {
		const { data } = await getSession();
		isAuthed = !!data?.session;
	} catch {
		// 会话探测失败（网络/CORS/服务不可用）时按未登录处理，降级到守卫逻辑而非崩到 ErrorBoundary
		isAuthed = false;
	}

	if (!isAuthed && !isPublic) {
		throw redirect("/login");
	}
	if (isAuthed && isPublic) {
		throw redirect("/");
	}
	return { isAuthed };
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
	return (
		<div className="grid min-h-dvh place-items-center">
			<Loader />
		</div>
	);
}

export const links: Route.LinksFunction = () => [
	{ rel: "preconnect", href: "https://fonts.googleapis.com" },
	{
		rel: "preconnect",
		href: "https://fonts.gstatic.com",
		crossOrigin: "anonymous",
	},
	{
		rel: "stylesheet",
		href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Be+Vietnam+Pro:wght@400;500;600&display=swap",
	},
	{
		rel: "stylesheet",
		href: "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap",
	},
];

export function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="zh-CN">
			<head>
				<meta charSet="utf-8" />
				<meta
					name="viewport"
					content="width=device-width, initial-scale=1, viewport-fit=cover"
				/>
				<Meta />
				<Links />
			</head>
			<body className="min-h-dvh bg-surface font-body-md text-on-surface">
				{children}
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	return (
		<QueryClientProvider client={queryClient}>
			<ThemeProvider
				attribute="class"
				defaultTheme="light"
				disableTransitionOnChange
				storageKey="tiny-steps-theme"
			>
				<CurrentBabyProvider>
					<Outlet />
				</CurrentBabyProvider>
				<Toaster richColors />
			</ThemeProvider>
		</QueryClientProvider>
	);
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	let message = "Oops!";
	let details = "An unexpected error occurred.";
	let stack: string | undefined;
	if (isRouteErrorResponse(error)) {
		message = error.status === 404 ? "404" : "Error";
		details =
			error.status === 404
				? "The requested page could not be found."
				: error.statusText || details;
	} else if (import.meta.env.DEV && error && error instanceof Error) {
		details = error.message;
		stack = error.stack;
	}
	return (
		<main className="container mx-auto p-4 pt-16">
			<h1>{message}</h1>
			<p>{details}</p>
			{stack && (
				<pre className="w-full overflow-x-auto p-4">
					<code>{stack}</code>
				</pre>
			)}
		</main>
	);
}
