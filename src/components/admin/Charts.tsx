"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const fmt = (n: number) => n >= 1000 ? `${Math.round(n / 1000)}k` : String(n);

export function SalesChart({ data }: { data: { day: string; revenue: number; orders: number }[] }) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: -10, right: 8, top: 8 }}>
          <defs>
            <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d4af37" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#d4af37" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#00000010" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#8a8378" }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
          <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: "#8a8378" }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(v, name) => name === "revenue" ? [`Rs. ${Number(v).toLocaleString()}`, "Revenue"] : [v, "Orders"]}
            contentStyle={{ borderRadius: 12, border: "1px solid #0000001a", fontSize: 12 }} />
          <Area type="monotone" dataKey="revenue" stroke="#a8862a" strokeWidth={2} fill="url(#rev)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function VisitorsChart({ data }: { data: { day: string; visitors: number; views: number }[] }) {
  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: -20, right: 4, top: 8 }}>
          <CartesianGrid stroke="#00000010" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#8a8378" }} tickLine={false} axisLine={false} minTickGap={16} />
          <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#8a8378" }} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #0000001a", fontSize: 12 }} />
          <Bar dataKey="visitors" fill="#111111" radius={[4, 4, 0, 0]} name="Visitors" />
          <Bar dataKey="views" fill="#d4af37" radius={[4, 4, 0, 0]} name="Page views" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
