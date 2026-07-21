import {
	CartesianGrid,
	Line,
	LineChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";

export type GrowthChartPoint = {
	/** X 轴标签（月龄或日期，由调用方决定） */
	label: string;
	/** Y 轴数值，可空（该次未测该项） */
	value: number | null;
};

type GrowthChartProps = {
	data: GrowthChartPoint[];
	/** 折线颜色（sage / coral 的十六进制值） */
	color: string;
	/** tooltip 单位后缀，如 cm / kg */
	unit: string;
};

/** 通用成长曲线：浅色横向虚线网格 + 大号软圆点 + 悬停 tooltip 显示数值。 */
export function GrowthChart({ data, color, unit }: GrowthChartProps) {
	return (
		<div className="h-48 w-full">
			<ResponsiveContainer width="100%" height="100%">
				<LineChart
					data={data}
					margin={{ top: 8, right: 12, bottom: 4, left: -16 }}
				>
					<CartesianGrid
						strokeDasharray="4 4"
						vertical={false}
						stroke="#c2c8c3"
						strokeOpacity={0.5}
					/>
					<XAxis
						dataKey="label"
						tickLine={false}
						axisLine={false}
						tick={{ fontSize: 10, fill: "#8C8C8C" }}
						padding={{ left: 8, right: 8 }}
					/>
					<YAxis
						domain={["auto", "auto"]}
						tickLine={false}
						axisLine={false}
						width={40}
						tick={{ fontSize: 10, fill: "#8C8C8C" }}
					/>
					<Tooltip
						cursor={{ stroke: color, strokeOpacity: 0.3 }}
						contentStyle={{
							borderRadius: 12,
							border: "1px solid #e3e2e0",
							fontSize: 12,
							boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
						}}
						formatter={(v) => [v == null ? "未记录" : `${v} ${unit}`, ""]}
					/>
					<Line
						type="monotone"
						dataKey="value"
						stroke={color}
						strokeWidth={3}
						strokeLinecap="round"
						connectNulls
						dot={{ r: 4, fill: color, strokeWidth: 0 }}
						activeDot={{ r: 6, fill: color, stroke: "#fff", strokeWidth: 2 }}
					/>
				</LineChart>
			</ResponsiveContainer>
		</div>
	);
}
