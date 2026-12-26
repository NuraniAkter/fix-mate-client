"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface BarDatum {
  name: string;
  value: number;
  color?: string;
}

// Compact vertical bar chart used on dashboard overviews.
export function SimpleBarChart({
  data,
  valueFormatter = (value: number) => String(value),
}: {
  data: BarDatum[];
  valueFormatter?: (value: number) => string;
}) {
  const visible = data.filter((d) => d.value > 0);

  if (!visible.length) {
    return (
      <div className="grid h-56 place-items-center text-sm text-muted-foreground">
        No data to chart yet
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={visible} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            interval={0}
            tickFormatter={(value: string) => (value.length > 12 ? `${value.slice(0, 11)}…` : value)}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            width={44}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)", opacity: 0.4 }}
            formatter={(value) => [valueFormatter(Number(value)), ""]}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--border)",
              background: "var(--popover)",
              color: "var(--popover-foreground)",
              fontSize: 12,
            }}
          />
          <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={56}>
            {visible.map((entry, index) => (
              <Cell key={entry.name} fill={entry.color ?? `var(--chart-${(index % 5) + 1})`} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
