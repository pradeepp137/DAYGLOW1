"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { WeeklyActivityPoint } from "@/lib/actions/dashboard";

export function WeeklyActivityChart({
  data
}: {
  data: WeeklyActivityPoint[];
}) {
  const chartData = data.map((point) => ({
    ...point,
    label: new Date(point.date).toLocaleDateString("en-IN", {
      weekday: "short"
    })
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} barGap={6}>
          <CartesianGrid strokeDasharray="4 4" stroke="#EDEADF" vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} width={24} />
          <Tooltip
            cursor={{ fill: "rgba(255,214,51,0.12)" }}
            contentStyle={{
              borderRadius: 16,
              border: "1px solid #EDEADF",
              fontWeight: 700,
              fontSize: 12
            }}
          />
          <Bar dataKey="completed" stackId="a" fill="#FFD633" radius={[0, 0, 6, 6]} name="Completed" />
          <Bar dataKey="pending" stackId="a" fill="#EDEADF" radius={[6, 6, 0, 0]} name="Pending" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
