"use client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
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
        {`تعداد: ${Number(payload[0].value || 0).toLocaleString("fa-IR")}`}
      </p>
    </div>
  );
};

function OrdersBarChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,14,9,0.08)" />
        <XAxis dataKey="name" interval={0} tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} tickFormatter={(value) => value.toLocaleString("fa-IR")} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="count" fill="#711d1c" radius={[8, 8, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default OrdersBarChart;
