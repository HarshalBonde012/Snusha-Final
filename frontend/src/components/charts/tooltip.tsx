import React from "react";
import { useParticleChart } from "./line-chart";
export function ChartTooltip({ names, formatValue }: { names?: Record<string,string>; formatValue?: (value:number,key:string)=>string } = {}) {
  const { data, hovered, x, width } = useParticleChart();
  if(hovered===null||!data[hovered])return null;
  const row=data[hovered]; const entries=Object.entries(row).filter(([key,value])=>typeof value==="number"&&Number.isFinite(value));
  const left=Math.max(12,Math.min(width-190,x(hovered)+12));
  return <div className="particle-chart-tooltip" style={{left,top:14}}><strong>{String(row.month??row.date??"")}</strong>{entries.map(([key,value])=><div key={key}><i style={{background:key==="revenue"?"#A65F3B":"#D99A62"}}/><span>{names?.[key]??key}</span><b>{formatValue?formatValue(Number(value),key):Number(value).toLocaleString("en-IN")}</b></div>)}</div>;
}
