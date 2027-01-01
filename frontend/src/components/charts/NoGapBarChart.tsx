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
};

export default function NoGapBarChart({
  data,
  xDataKey,
  dataKey,
  gradientId,
  margin = { top: 8, right: 8, bottom: 40, left: 8 },
  orientation = "vertical",
}: NoGapBarChartProps) {
  const chartData = data.filter((row) => Number.isFinite(Number(row[dataKey])));
  if (!chartData.length) {
    return <div className="empty-state">There is no data available for this chart.</div>;
  }

  return (
    <BarChart data={chartData} xDataKey={xDataKey} margin={margin} barGap={0} orientation={orientation}>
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
