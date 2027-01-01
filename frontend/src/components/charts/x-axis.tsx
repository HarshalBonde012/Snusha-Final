import React from "react";
import { useParticleChart } from "./line-chart";
export function XAxis({ labels }: { labels?: string[] } = {}) {
  const { data, width, height, margin, x } = useParticleChart();
  const indexes = data.length <= 5 ? data.map((_,i)=>i) : [0,Math.round((data.length-1)/4),Math.round((data.length-1)/2),Math.round(3*(data.length-1)/4),data.length-1];
  return <div className="particle-chart-xaxis" style={{left:margin.left,right:margin.right,bottom:7}}>{indexes.map((i,n)=><span key={i} style={{left:x(i)-margin.left}}>{labels?.[i] ?? String(data[i]?.month ?? data[i]?.date ?? "")}</span>)}</div>;
}
