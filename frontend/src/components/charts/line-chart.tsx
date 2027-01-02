import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { area as d3Area, curveMonotoneX, line as d3Line } from "d3-shape";

export type ChartPoint = Record<string, any>;
export type ChartMargin = { top: number; right: number; bottom: number; left: number };
type ChartContextValue = { data: ChartPoint[]; width: number; height: number; margin: ChartMargin; x: (index: number) => number; y: (value: number, key: string) => number; domain: Record<string, [number, number]>; hovered: number | null; setHovered: (value: number | null) => void };
const ChartContext = createContext<ChartContextValue | null>(null);
export const useParticleChart = () => { const value = useContext(ChartContext); if (!value) throw new Error("Chart component must be inside LineChart"); return value; };

export function LineChart({ data, children, margin = { top: 28, right: 24, bottom: 44, left: 24 }, height = 300, className = "" }: { data: ChartPoint[]; children: React.ReactNode; margin?: Partial<ChartMargin>; height?: number; className?: string }) {
  const [width, setWidth] = useState(720);
  const [hovered, setHovered] = useState<number | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const node = rootRef.current; if (!node) return;
    const observer = new ResizeObserver(entries => { const w = entries[0]?.contentRect.width; if (w) setWidth(w); });
    observer.observe(node); return () => observer.disconnect();
  }, []);
  const resolved = { top: margin.top ?? 28, right: margin.right ?? 24, bottom: margin.bottom ?? 44, left: margin.left ?? 24 };
  const plotWidth = Math.max(1, width - resolved.left - resolved.right);
  const plotHeight = Math.max(1, height - resolved.top - resolved.bottom);
  const domain = useMemo(() => {
    const result: Record<string, [number, number]> = {};
    const keys = [...new Set(data.flatMap(row => Object.keys(row)).filter(key => data.some(row => typeof row[key] === "number" && Number.isFinite(row[key]))))];
    const values = keys.flatMap(key => data.map(row => Number(row[key])).filter(value => Number.isFinite(value) && value >= 0));
    if (values.length) {
      const max = Math.max(...values);
      const rawStep = Math.max(max / 4, 1);
      const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
      const normalized = rawStep / magnitude;
      const niceStep = (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) * magnitude;
      const niceMax = niceStep * 4;
      const shared: [number, number] = [0, niceMax];
      keys.forEach(key => { result[key] = shared; });
    }
    return result;
  }, [data]);
  const x = useCallback((index: number) => resolved.left + (data.length <= 1 ? plotWidth / 2 : (index / (data.length - 1)) * plotWidth), [resolved.left, data.length, plotWidth]);
  const y = useCallback((value: number, key: string) => { const d = domain[key] || [0, 1]; return resolved.top + plotHeight - ((value - d[0]) / (d[1] - d[0])) * plotHeight; }, [domain, resolved.top, plotHeight]);
  const value = { data, width, height, margin: resolved, x, y, domain, hovered, setHovered };
  return <ChartContext.Provider value={value}><div ref={rootRef} className={`particle-chart-root ${className}`} style={{ height }} onMouseLeave={() => setHovered(null)} onMouseMove={event => { const rect = event.currentTarget.getBoundingClientRect(); const px = event.clientX - rect.left - resolved.left; const index = Math.max(0, Math.min(data.length - 1, Math.round((px / plotWidth) * Math.max(0, data.length - 1)))); setHovered(data.length ? index : null); }}><svg className="particle-chart-grid" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">{[0,.25,.5,.75,1].map((v,i)=><line key={i} x1={resolved.left} x2={width-resolved.right} y1={resolved.top+v*plotHeight} y2={resolved.top+v*plotHeight} stroke="#E9E1D7" strokeDasharray="3 7" />)}</svg>{children}</div></ChartContext.Provider>;
}

export function buildParticlePath(data: ChartPoint[], dataKey: string, x: (i:number)=>number, y: (v:number,k:string)=>number) {
  return d3Line<ChartPoint>().defined(d => Number.isFinite(Number(d[dataKey]))).x((d,i)=>x(i)).y(d=>y(Number(d[dataKey]),dataKey)).curve(curveMonotoneX)(data) || "";
}

export function buildParticleAreaPath(data: ChartPoint[], dataKey: string, x: (i:number)=>number, y: (v:number,k:string)=>number, baseline: number) {
  return d3Area<ChartPoint>().defined(d => Number.isFinite(Number(d[dataKey]))).x((d,i)=>x(i)).y0(baseline).y1(d=>y(Number(d[dataKey]),dataKey)).curve(curveMonotoneX)(data) || "";
}
