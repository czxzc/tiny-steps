import { Button } from "@tiny-steps/ui/components/button";
import { Input } from "@tiny-steps/ui/components/input";
import { Label } from "@tiny-steps/ui/components/label";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { CURRENT_BABY_STORAGE_KEY } from "../lib/current-baby";
import { signUp } from "../utils/auth";
import { queryClient } from "../utils/trpc";
import type { Route } from "./+types/register";

export function meta(_: Route.MetaArgs) {
	return [
		{ title: "宝宝记 - 注册" },
		{ name: "description", content: "创建宝宝记账号，开启专属成长旅程" },
	];
}

const registerSchema = z.object({
	name: z.string().min(1, { message: "请输入昵称" }),
	email: z.email({ message: "请输入有效的邮箱地址" }),
	password: z.string().min(8, { message: "密码至少 8 位" }),
});

type FieldErrors = { name?: string; email?: string; password?: string };

export default function Register() {
	const navigate = useNavigate();
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [errors, setErrors] = useState<FieldErrors>({});
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (submitting) return;
		const parsed = registerSchema.safeParse({ name, email, password });
		if (!parsed.success) {
			const flat = z.flattenError(parsed.error).fieldErrors;
			setErrors({
				name: flat.name?.[0],
				email: flat.email?.[0],
				password: flat.password?.[0],
			});
			return;
		}
		setErrors({});
		setSubmitting(true);
		try {
			const { error } = await signUp.email({
				name: parsed.data.name,
				email: parsed.data.email,
				password: parsed.data.password,
			});
			if (error) {
				toast.error(error.message ?? "注册失败，请稍后再试");
				return;
			}
			queryClient.clear();
			localStorage.removeItem(CURRENT_BABY_STORAGE_KEY);
			toast.success("账号创建成功");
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
						创建账号
					</h1>
					<p className="text-text-soft">开启宝宝的专属成长记录</p>
				</div>

				<form
					onSubmit={handleSubmit}
					className="w-full max-w-sm space-y-5"
					noValidate
				>
					<div className="space-y-1.5">
						<Label htmlFor="name">昵称</Label>
						<Input
							id="name"
							type="text"
							autoComplete="name"
							placeholder="你的昵称"
							value={name}
							onChange={(e) => setName(e.target.value)}
							aria-invalid={!!errors.name}
						/>
						{errors.name && (
							<p className="px-1 text-destructive text-sm">{errors.name}</p>
						)}
					</div>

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
							autoComplete="new-password"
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
						{submitting ? "注册中…" : "注册"}
					</Button>

					<p className="text-center text-sm text-text-soft">
						已有账号？{" "}
						<Link
							to="/login"
							className="font-semibold text-primary hover:underline"
						>
							去登录
						</Link>
					</p>
				</form>
			</main>
		</div>
	);
}
