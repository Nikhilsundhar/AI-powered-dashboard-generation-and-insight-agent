import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  Legend
} from "recharts";

// Vibrant, premium chart color palette
const CHART_COLORS = [
  "#6366f1", // Indigo
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#ec4899", // Pink/Rose
  "#06b6d4", // Cyan
  "#8b5cf6", // Purple/Violet
  "#ef4444"  // Red
];

// Custom Tooltip component for a unified premium design
const CustomTooltip = ({ active, payload, label, xField, yField }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip-container">
        <div className="chart-tooltip-label">{label || "Item"}</div>
        {payload.map((entry, idx) => (
          <div key={idx} className="chart-tooltip-value" style={{ color: entry.color || "#a78bfa" }}>
            <span className="tooltip-dot" style={{ backgroundColor: entry.color || "#a78bfa" }}></span>
            <span className="tooltip-name">{entry.name || yField}:</span>
            <span className="tooltip-val">
              {typeof entry.value === "number" ? entry.value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 }) : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// 1. Bar Chart Renderer
const BarChartRenderer = ({ data, xField, yField, title }) => {
  return (
    <div className="chart-wrapper">
      <h3 className="chart-title">{title}</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#818cf8" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.4} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis
              dataKey={xField}
              stroke="#9ca3af"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#9ca3af"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => typeof value === 'number' && value >= 1000 ? `${(value/1000).toFixed(0)}k` : value}
            />
            <Tooltip content={<CustomTooltip xField={xField} yField={yField} />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
            <Bar
              dataKey={yField}
              name={yField.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
              fill="url(#barGradient)"
              radius={[6, 6, 0, 0]}
              maxBarSize={50}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// 2. Line Chart Renderer
const LineChartRenderer = ({ data, xField, yField, title }) => {
  return (
    <div className="chart-wrapper">
      <h3 className="chart-title">{title}</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis
              dataKey={xField}
              stroke="#9ca3af"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#9ca3af"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => typeof value === 'number' && value >= 1000 ? `${(value/1000).toFixed(0)}k` : value}
            />
            <Tooltip content={<CustomTooltip xField={xField} yField={yField} />} />
            <Line
              type="monotone"
              dataKey={yField}
              name={yField.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
              stroke="#34d399"
              strokeWidth={3}
              dot={{ r: 4, strokeWidth: 1, fill: "#10b981" }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// 3. Pie Chart Renderer
const PieChartRenderer = ({ data, xField, yField, title }) => {
  return (
    <div className="chart-wrapper">
      <h3 className="chart-title">{title}</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey={yField}
              nameKey={xField}
              cx="50%"
              cy="50%"
              innerRadius="50%"
              outerRadius="75%"
              paddingAngle={4}
              label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              labelLine={{ stroke: "rgba(255,255,255,0.15)", strokeWidth: 1 }}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => typeof value === 'number' ? value.toLocaleString() : value} />
            <Legend verticalAlign="bottom" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: "#9ca3af" }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// 4. Area Chart Renderer (Extensible Addition)
const AreaChartRenderer = ({ data, xField, yField, title }) => {
  return (
    <div className="chart-wrapper">
      <h3 className="chart-title">{title}</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis
              dataKey={xField}
              stroke="#9ca3af"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#9ca3af"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => typeof value === 'number' && value >= 1000 ? `${(value/1000).toFixed(0)}k` : value}
            />
            <Tooltip content={<CustomTooltip xField={xField} yField={yField} />} />
            <Area
              type="monotone"
              dataKey={yField}
              name={yField.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
              stroke="#fbbf24"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#areaGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// Extensible registry mapping visualization types to components
const CHART_REGISTRY = {
  bar_chart: BarChartRenderer,
  line_chart: LineChartRenderer,
  pie_chart: PieChartRenderer,
  area_chart: AreaChartRenderer,
  // Add looker_chart or looker_api here in the future
};

function ChartRenderer({ chart }) {
  if (!chart || !chart.type || !chart.data) {
    return <div className="chart-error">No visualization data provided.</div>;
  }

  // Resolve component dynamically based on the registry
  const ChartComponent = CHART_REGISTRY[chart.type];

  const xField = chart.config?.x_field || Object.keys(chart.data[0] || {})[0];
  const yField = chart.config?.y_field || Object.keys(chart.data[0] || {})[1];

  if (!ChartComponent) {
    return (
      <div className="chart-error">
        Unsupported visualization type: "{chart.type}".
      </div>
    );
  }

  return (
    <ChartComponent
      data={chart.data}
      xField={xField}
      yField={yField}
      title={chart.title}
    />
  );
}

export default ChartRenderer;