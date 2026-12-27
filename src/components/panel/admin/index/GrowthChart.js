"use client";
import React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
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
          {`امسال: ${Number(payload[0]?.value || 0).toLocaleString("fa-IR")} تومان`}
        </p>
        {payload[1] && (
          <p style={{ margin: "4px 0 0" }}>
            {`پارسال: ${Number(payload[1].value || 0).toLocaleString("fa-IR")} تومان`}
          </p>
        )}
      </div>
    );
  }
  return null;
};

function GrowthChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,14,9,0.08)" />
        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
        <YAxis tickFormatter={(value) => value.toLocaleString("fa-IR")} />
        <Tooltip content={<CustomTooltip />} />
        <Line type="monotone" dataKey="current" stroke="#711d1c" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="prev" stroke="#8a6a4f" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default GrowthChart;
