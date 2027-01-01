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
};

export default function NoGapBarChart({
  data,
  xDataKey,
  dataKey,
  gradientId,
  margin,
  orientation = "vertical",
  aspectRatio,
}: NoGapBarChartProps) {
  const chartData = data.filter((row) => Number.isFinite(Number(row[dataKey])));
  if (!chartData.length) {
    return <div className="empty-state">There is no data available for this chart.</div>;
  }

  // Keep charts compact inside dashboard cards. Horizontal charts retain extra
  // height for category labels; vertical charts use a wider, shorter canvas.
  const resolvedAspectRatio = aspectRatio ?? (orientation === "horizontal" ? "2.1 / 1" : "3 / 1");
  const resolvedMargin = margin ?? (orientation === "horizontal"
    ? { top: 8, right: 16, bottom: 8, left: 132 }
    : { top: 8, right: 12, bottom: 34, left: 12 });

  return (
    <BarChart
      data={chartData}
      xDataKey={xDataKey}
      margin={resolvedMargin}
      barGap={0}
      orientation={orientation}
      aspectRatio={resolvedAspectRatio}
      className="snusha-no-gap-chart"
    >
      <LinearGradient from="var(--chart-3)" id={gradientId} to="transparent" />
      <Grid horizontal={orientation === "vertical"} vertical={orientation === "horizontal"} />
      <Bar dataKey={dataKey} fill={`url(#${gradientId})`} lineCap="butt" stroke="var(--chart-3)" />
      {orientation === "horizontal" ? <BarYAxis /> : null}
      <BarXAxis />
      <ChartTooltip showCrosshair={false} showDots={false} />
      {orientation === "vertical" ? <BarLineIndicator data={chartData} valueKey={dataKey} xKey={xDataKey} /> : null}
    </BarChart>
  );
}
