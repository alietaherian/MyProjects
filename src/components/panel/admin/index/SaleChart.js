"use client";
import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const CustomTooltip = ({ active, payload, label, valueLabel = "فروش" }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: "#fff8f1",
          padding: "8px 12px",
          border: "1px solid rgba(113,29,28,0.16)",
          borderRadius: "10px",
        }}
      >
        <p style={{ margin: 0 }}>{label}</p>
        <p style={{ margin: "4px 0 0" }}>
          {`${valueLabel}: ${Number(payload[0].value || 0).toLocaleString("fa-IR")} تومان`}
        </p>
      </div>
    );
  }
  return null;
};

function SaleChart({ data = [], valueLabel = "فروش" }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,14,9,0.08)" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis tickFormatter={(value) => value.toLocaleString("fa-IR")} />
        <Tooltip content={<CustomTooltip valueLabel={valueLabel} />} />
        <Area type="monotone" dataKey="sale" stroke="#711d1c" fill="#711D1C" fillOpacity={0.28} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default SaleChart;
