"use client";

import { motion, useSpring } from "motion/react";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { useChart } from "./chart-context";

function AnimatedBarLine({
  barX,
  barTopY,
  barBottomY,
  width,
  isHovered,
}: {
  barX: number;
  barTopY: number;
  barBottomY: number;
  width: number;
  isHovered: boolean;
}) {
  const animatedY = useSpring(barBottomY, { stiffness: 300, damping: 30 });
  const animatedOpacity = useSpring(0, { stiffness: 300, damping: 30 });

  useEffect(() => {
    animatedY.set(isHovered ? barTopY : barBottomY);
    animatedOpacity.set(isHovered ? 1 : 0);
  }, [isHovered, barTopY, barBottomY, animatedY, animatedOpacity]);

  return (
    <motion.rect
      fill="var(--chart-indicator-color, var(--chart-3))"
      height={2}
      style={{ opacity: animatedOpacity, y: animatedY }}
      width={width}
      x={barX}
    />
  );
}

export interface BarLineIndicatorProps {
  data: Record<string, unknown>[];
  valueKey: string;
  xKey: string;
}

export function BarLineIndicator({ data, valueKey, xKey }: BarLineIndicatorProps) {
  const { barScale, bandWidth, innerHeight, margin, containerRef, hoveredBarIndex, yScale } = useChart();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const container = containerRef.current;
  if (!mounted || !container || !bandWidth || !barScale) return null;

  return createPortal(
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-50 overflow-visible" height="100%" width="100%">
      <g transform={`translate(${margin.left},${margin.top})`}>
        {data.map((datum, index) => {
          const xValue = String(datum[xKey] ?? "");
          const x = barScale(xValue) ?? 0;
          const rawValue = Number(datum[valueKey] ?? 0);
          const top = Number.isFinite(rawValue) ? (yScale(rawValue) ?? innerHeight) : innerHeight;
          return (
            <AnimatedBarLine
              barBottomY={innerHeight}
              barTopY={top}
              barX={x}
              isHovered={hoveredBarIndex === index}
              key={xValue || index}
              width={bandWidth}
            />
          );
        })}
      </g>
    </svg>,
    container
  );
}

BarLineIndicator.displayName = "BarLineIndicator";
