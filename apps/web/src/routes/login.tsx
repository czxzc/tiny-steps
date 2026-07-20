import { Button } from "@tiny-steps/ui/components/button";
import { Input } from "@tiny-steps/ui/components/input";
import { Label } from "@tiny-steps/ui/components/label";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { CURRENT_BABY_STORAGE_KEY } from "../lib/current-baby";
import { signIn } from "../utils/auth";
import { queryClient } from "../utils/trpc";
import type { Route } from "./+types/login";

export function meta(_: Route.MetaArgs) {
	return [
		{ title: "宝宝记 - 登录" },
		{
			name: "description",
			content: "记录宝宝的每一份成长，登录开始你的专属旅程",
		},
	];
}

const loginSchema = z.object({
	email: z.email({ message: "请输入有效的邮箱地址" }),
	password: z.string().min(8, { message: "密码至少 8 位" }),
});

export default function Login() {
	const navigate = useNavigate();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [errors, setErrors] = useState<{ email?: string; password?: string }>(
		{},
	);
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (submitting) return;
		const parsed = loginSchema.safeParse({ email, password });
		if (!parsed.success) {
			const flat = z.flattenError(parsed.error).fieldErrors;
			setErrors({ email: flat.email?.[0], password: flat.password?.[0] });
			return;
		}
		setErrors({});
		setSubmitting(true);
		try {
			const { error } = await signIn.email({
				email: parsed.data.email,
				password: parsed.data.password,
			});
			if (error) {
				toast.error(error.message ?? "登录失败，请检查邮箱或密码");
				return;
			}
			// 登录成功清掉可能残留的上一账号缓存
			queryClient.clear();
			localStorage.removeItem(CURRENT_BABY_STORAGE_KEY);
			toast.success("欢迎回来");
			navigate("/", { replace: true });
		} catch {
			toast.error("网络异常，请稍后重试");
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className="flex min-h-dvh flex-col bg-surface text-on-surface">
			<main className="flex flex-grow flex-col items-center px-5 pb-10">
				<div className="mt-16 mb-10 flex flex-col items-center text-center">
					<h1 className="mb-2 font-semibold text-2xl text-primary tracking-tight">
						宝宝记
					</h1>
					<p className="text-text-soft">记录宝宝的每一份成长</p>
				</div>

				<form
					onSubmit={handleSubmit}
					className="w-full max-w-sm space-y-5"
					noValidate
				>
					<div className="space-y-1.5">
						<Label htmlFor="email">邮箱</Label>
						<Input
							id="email"
							type="email"
							autoComplete="email"
							placeholder="you@example.com"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							aria-invalid={!!errors.email}
						/>
						{errors.email && (
							<p className="px-1 text-destructive text-sm">{errors.email}</p>
						)}
					</div>

					<div className="space-y-1.5">
						<Label htmlFor="password">密码</Label>
						<Input
							id="password"
							type="password"
							autoComplete="current-password"
							placeholder="至少 8 位"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							aria-invalid={!!errors.password}
						/>
						{errors.password && (
							<p className="px-1 text-destructive text-sm">{errors.password}</p>
						)}
					</div>

					<Button
						type="submit"
						className="h-12 w-full text-base"
						disabled={submitting}
					>
						{submitting ? "登录中…" : "登录"}
					</Button>

					<p className="text-center text-sm text-text-soft">
						还没有账号？{" "}
						<Link
							to="/register"
							className="font-semibold text-primary hover:underline"
						>
							注册宝宝记
						</Link>
					</p>
				</form>
			</main>
		</div>
	);
}
