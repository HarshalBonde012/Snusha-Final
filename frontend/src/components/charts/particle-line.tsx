import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParticleChart, buildParticlePath, buildParticleAreaPath } from "./line-chart";

const DEFAULT_COLORS = ["#75452F", "#A65F3B", "#C77B4A", "#D99A62"];
type Props = {
  dataKey: string;
  colors?: readonly string[];
  density?: number;
  effect?: "assemble" | "comet" | "stardust";
  spread?: number;
  stroke?: string;
  strokeWidth?: number;
  showArea?: boolean;
  showPoints?: boolean;
  showGuides?: boolean;
  showYAxisLabels?: boolean;
  showTooltip?: boolean;
};
const formatCompactINR = (value: number) => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}k`;
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
};
const formatINR = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;

export function ParticleLine({
  dataKey,
  colors = DEFAULT_COLORS,
  density = 3,
  effect = "assemble",
  spread = 110,
  stroke = "#A65F3B",
  strokeWidth = 2.5,
  showArea = true,
  showPoints = true,
  showGuides = true,
  showYAxisLabels = true,
  showTooltip = true,
}: Props) {
  const { data, width, height, margin, x, y, domain, hovered, setHovered } = useParticleChart();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const points = useMemo(
    () => data.map((row, i) => ({ x: x(i), y: y(Number(row[dataKey]), dataKey), row, index: i })).filter(p => Number.isFinite(p.y)),
    [data, dataKey, width, height, x, y]
  );
  const path = useMemo(() => buildParticlePath(data, dataKey, x, y), [data, dataKey, width, height, x, y]);
  const baseline = height - margin.bottom;
  const areaPath = useMemo(() => buildParticleAreaPath(data, dataKey, x, y, baseline), [data, dataKey, width, height, x, y, baseline]);
  const active = hovered !== null ? points.find(p => p.index === hovered) : null;
  const domainRange = domain[dataKey] || [0, 1];
  const tickValues = [0, 1, 2, 3, 4].map(i => domainRange[1] - ((domainRange[1] - domainRange[0]) * i) / 4);

  useEffect(() => {
    setRevealed(false);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !points.length) { setRevealed(true); return; }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setRevealed(true); return; }
    const isSmallScreen = window.matchMedia("(max-width: 760px)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1 : 1.5);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(isSmallScreen ? 190 : 420, Math.max(isSmallScreen ? 90 : 150, Math.floor(width * density * .18)));
    const particles = Array.from({ length: count }, (_, i) => {
      const target = points[Math.min(points.length - 1, Math.floor(Math.random() * points.length))];
      return {
        tx: target.x, ty: target.y,
        sx: target.x + (Math.random() - .5) * spread * 2,
        sy: target.y - spread * (.25 + Math.random()),
        delay: Math.random() * .3,
        size: .85 + Math.random() * 1.85,
        color: colors[i % colors.length],
        seed: Math.random() * Math.PI * 2,
      };
    });
    let raf = 0;
    let start = 0;
    const duration = isSmallScreen ? 1050 : (effect === "assemble" ? 1450 : 1200);
    const draw = (now: number) => {
      if (!start) start = now;
      const p = Math.min(1, (now - start) / duration);
      ctx.clearRect(0, 0, width, height);
      particles.forEach(part => {
        const t = Math.max(0, Math.min(1, (p - part.delay) / (1 - part.delay)));
        const ease = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        let px = part.sx + (part.tx - part.sx) * ease;
        let py = part.sy + (part.ty - part.sy) * ease + Math.sin(t * 6 + part.seed) * (1 - t) * 5;
        if (effect === "comet") { px = part.tx - (1 - t) * 35; py = part.ty + (1 - t) * Math.sin(part.seed) * 18; }
        if (effect === "stardust") py = part.ty - (1 - t) * 25;
        ctx.globalAlpha = t < .05 ? t / .05 : Math.min(1, (1 - t) * 3 + .18);
        ctx.fillStyle = part.color;
        ctx.beginPath();
        ctx.arc(px, py, part.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (p < 1) raf = requestAnimationFrame(draw);
      else { ctx.clearRect(0, 0, width, height); setRevealed(true); }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [data, dataKey, width, height, colors, density, effect, spread, points]);

  const colorStops = colors.map((color, i) => <stop key={i} offset={`${(i / Math.max(1, colors.length - 1)) * 100}%`} stopColor={color} />);
  const gradientId = `particle-${dataKey}-area`;
  const tooltipLeft = active ? Math.max(10, Math.min(width - 190, active.x + 14)) : 0;
  const tooltipTop = active ? Math.max(8, Math.min(height - 82, active.y - 72)) : 0;

  return <>
    <svg className="particle-chart-series" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-label={dataKey}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A9754C" stopOpacity=".34" />
          <stop offset="58%" stopColor="#D9B58F" stopOpacity=".16" />
          <stop offset="100%" stopColor="#F8F3EC" stopOpacity=".015" />
        </linearGradient>
        <linearGradient id={`particle-${dataKey}-gradient`} x1="0" y1="0" x2="1" y2="0">{colorStops}</linearGradient>
        <filter id={`particle-${dataKey}-glow`}><feGaussianBlur stdDeviation="3.5" /></filter>
      </defs>
      {showArea && <path d={areaPath} fill={`url(#${gradientId})`} opacity={revealed ? 1 : .25} />}
      {showGuides && tickValues.map((value, i) => {
        const yy = margin.top + (i / (tickValues.length - 1)) * (height - margin.top - margin.bottom);
        return <g key={i}>
          <line x1={margin.left} x2={width - margin.right} y1={yy} y2={yy} stroke="#E9E1D7" strokeDasharray="3 7" opacity=".7" />
          {showYAxisLabels && <text x={margin.left - 7} y={yy + 3} textAnchor="end" fill="#9A8978" fontSize="9">{formatCompactINR(value)}</text>}
        </g>;
      })}
      <path d={path} fill="none" stroke={stroke} strokeWidth={strokeWidth * 3.2} opacity=".13" filter={`url(#particle-${dataKey}-glow)`} />
      <path d={path} fill="none" stroke={`url(#particle-${dataKey}-gradient)`} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" opacity={revealed ? 1 : .08} />
      {showPoints && points.map(point => <circle key={point.index} cx={point.x} cy={point.y} r={active?.index === point.index ? 5.2 : 2.8} fill={active?.index === point.index ? "#FFFDF9" : "#A9754C"} stroke="#FFFDF9" strokeWidth={active?.index === point.index ? 2 : 1.2} opacity={revealed ? .95 : .25} />)}
      {active && <>
        <line x1={active.x} x2={active.x} y1={margin.top} y2={baseline} stroke="#A9754C" strokeDasharray="4 4" opacity=".65" />
        <circle cx={active.x} cy={active.y} r="8" fill="#A9754C" opacity=".14" />
        <circle cx={active.x} cy={active.y} r="4.5" fill="#FFFDF9" stroke="#A9754C" strokeWidth="2.5" />
      </>}
    </svg>
    {active && showTooltip && <div className="particle-chart-tooltip" style={{ left: tooltipLeft, top: tooltipTop }}>
      <strong>{String(active.row.period ?? active.row.date ?? "Forecast")}</strong>
      <div><i style={{ background: "#A9754C" }} /><span>Forecast revenue</span><b>{formatINR(Number(active.row[dataKey]) || 0)}</b></div>
    </div>}
    <canvas ref={canvasRef} className="particle-chart-canvas" style={{ opacity: revealed ? 0 : 1, pointerEvents: "none" }} />
  </>;
}
