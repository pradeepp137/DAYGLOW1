"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { AnalyticsPoint } from "@/lib/actions/analytics";

export function TrendChart({ data }: { data: AnalyticsPoint[] }) {
  const chart = data.map((point) => ({
    ...point,
    label: new Date(point.date + "T12:00:00").toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric"
    })
  }));

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chart}>
          <CartesianGrid strokeDasharray="4 4" stroke="#EDEADF" vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} fontSize={12} width={28} />
          <Tooltip
            contentStyle={{
              borderRadius: 16,
              border: "1px solid #EDEADF",
              fontWeight: 700,
              fontSize: 12
            }}
          />
          <Line
            type="monotone"
            dataKey="completed"
            stroke="#FFD633"
            strokeWidth={3}
            dot={{ fill: "#FFD633", r: 4 }}
            name="Completed"
          />
          <Line
            type="monotone"
            dataKey="total"
            stroke="#EDEADF"
            strokeWidth={2}
            dot={false}
            name="Total"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
