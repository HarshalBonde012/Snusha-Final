import { BarChart } from "@/components/charts/bar-chart";
import { Bar } from "@/components/charts/bar";
import { BarXAxis } from "@/components/charts/bar-x-axis";
import { BarYAxis } from "@/components/charts/bar-y-axis";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip/index";
import { LinearGradient } from "@/components/charts/gradients";
import { BarLineIndicator } from "@/components/charts/bar-line-indicator";

type NoGapBarChartProps = {
  data: Record<string, unknown>[];
  xDataKey: string;
  dataKey: string;
  gradientId: string;
  margin?: { top?: number; right?: number; bottom?: number; left?: number };
  valueFormatter?: (value: number) => string;
  orientation?: "vertical" | "horizontal";
  aspectRatio?: string;
  barWidth?: number;
};

function formatCompactAxisValue(value: number): string {
  const abs = Math.abs(value);
  const compact = (amount: number, suffix: string) =>
    `${Number(amount.toFixed(1)).toLocaleString("en-IN")}${suffix}`;
  if (abs >= 10_000_000) return compact(value / 10_000_000, "Cr");
  if (abs >= 100_000) return compact(value / 100_000, "L");
  if (abs >= 1_000) return compact(value / 1_000, "k");
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(value);
}

const COPPER = "#A9754C";
const COPPER_LIGHT = "#D9B58F";
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function NoGapBarChart({
  data,
  xDataKey,
  dataKey,
  gradientId,
  margin,
  orientation = "vertical",
  aspectRatio,
  barWidth,
  valueFormatter,
}: NoGapBarChartProps) {
  const chartData = data.filter((row) => {
    const value = Number(row[dataKey]);
    return Number.isFinite(value) && value > 0;
  });

  if (!chartData.length) {
    return <div className="empty-state">There is no data available for this chart.</div>;
  }

  const horizontal = orientation === "horizontal";
  const longestLabel = chartData.reduce((longest, row) => {
    const label = String(row[xDataKey] ?? "");
    return Math.max(longest, label.length);
  }, 0);

  // Give long product/store names their own axis space instead of clipping them.
  const labelGutter = horizontal ? clamp(Math.ceil(longestLabel * 6.4) + 28, 132, 238) : 20;
  const resolvedMargin = horizontal
    ? {
        top: Math.max(margin?.top ?? 12, 12),
        right: Math.max(margin?.right ?? 28, 28),
        bottom: Math.max(margin?.bottom ?? 18, 18),
        left: Math.max(margin?.left ?? 0, labelGutter),
      }
    : {
        top: Math.max(margin?.top ?? 12, 12),
        right: Math.max(margin?.right ?? 24, 24),
        bottom: Math.max(margin?.bottom ?? 58, 58),
        left: Math.max(margin?.left ?? 20, 20),
      };

  // Horizontal charts grow with the number of rows, keeping bars evenly spaced.
  const chartHeight = horizontal
    ? Math.max(280, chartData.length * Math.max(42, (barWidth ?? 22) + 20) + 96)
    : 260;

  return (
    <div
      className={`snusha-chart-frame ${horizontal ? "is-horizontal" : "is-vertical"}`}
      style={{
        width: "100%",
        minWidth: 0,
        height: chartHeight,
        minHeight: chartHeight,
        overflow: "visible",
        position: "relative",
        boxSizing: "border-box",
      }}
    >
      <style>{`.snusha-chart-frame > .snusha-no-gap-chart { width: 100% !important; height: 100% !important; min-width: 0 !important; min-height: 0 !important; max-height: none !important; aspect-ratio: auto !important; overflow: visible !important; } .snusha-chart-frame svg { overflow: visible; } .snusha-chart-frame .recharts-cartesian-axis-tick-value, .snusha-chart-frame text { fill: #C9BBA9; } .snusha-chart-frame .recharts-cartesian-grid line { stroke: rgba(201, 170, 132, .22); }`}</style>
      <BarChart
        data={chartData}
        xDataKey={xDataKey}
        margin={resolvedMargin}
        barGap={0}
        barWidth={barWidth ?? (horizontal ? 22 : 46)}
        orientation={orientation}
        aspectRatio={aspectRatio ?? "auto"}
        className="snusha-no-gap-chart"
      >
        <LinearGradient from={COPPER} id={gradientId} to={COPPER_LIGHT} />
        <Grid horizontal={!horizontal} vertical={horizontal} />
        <Bar dataKey={dataKey} fill={`url(#${gradientId})`} lineCap="butt" stroke={COPPER} showValue valueLabelPosition="top" valueLabelColor="#4B3022" valueLabelFormatter={formatCompactAxisValue} />
        {horizontal ? <BarYAxis /> : null}
        <BarXAxis formatValue={valueFormatter ?? formatCompactAxisValue} />
        <ChartTooltip showCrosshair={false} showDots={false} />
        {!horizontal ? <BarLineIndicator data={chartData} valueKey={dataKey} xKey={xDataKey} /> : null}
      </BarChart>
    </div>
  );
}
