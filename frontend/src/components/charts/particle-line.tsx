import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParticleChart, buildParticlePath } from "./line-chart";

const DEFAULT_COLORS = ["#75452F", "#A65F3B", "#C77B4A", "#D99A62"];
type Props = { dataKey: string; colors?: readonly string[]; density?: number; effect?: "assemble" | "comet" | "stardust"; spread?: number; stroke?: string; strokeWidth?: number };
export function ParticleLine({ dataKey, colors = DEFAULT_COLORS, density = 3, effect = "assemble", spread = 110, stroke = "#A65F3B", strokeWidth = 2.5 }: Props) {
  const { data, width, height, x, y, hovered, setHovered } = useParticleChart();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const points = useMemo(() => data.map((row,i)=>({x:x(i),y:y(Number(row[dataKey]),dataKey)})).filter(p=>Number.isFinite(p.y)), [data, dataKey, width, height]);
  const path = useMemo(()=>buildParticlePath(data,dataKey,x,y),[data,dataKey,width,height]);
  useEffect(() => {
    setRevealed(false);
    const canvas=canvasRef.current; const ctx=canvas?.getContext("2d"); if(!canvas||!ctx||!points.length){setRevealed(true);return;} if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setRevealed(true);return;}
    const isSmallScreen=window.matchMedia("(max-width: 760px)").matches; const dpr=Math.min(window.devicePixelRatio||1, isSmallScreen ? 1 : 1.5); canvas.width=width*dpr; canvas.height=height*dpr; canvas.style.width=`${width}px`; canvas.style.height=`${height}px`; ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.min(isSmallScreen ? 190 : 420,Math.max(isSmallScreen ? 90 : 150,Math.floor(width*density*.18)));
    const particles=Array.from({length:count},(_,i)=>{const t=Math.random();const target=points[Math.min(points.length-1,Math.floor(t*(points.length-1)))];return {tx:target.x,ty:target.y,sx:target.x+(Math.random()-.5)*spread*2,sy:target.y-spread*(.25+Math.random()),delay:Math.random()*.30,size:.85+Math.random()*1.85,color:colors[i%colors.length],seed:Math.random()*Math.PI*2};});
    let raf=0,start=0;const duration=isSmallScreen ? 1050 : (effect==="assemble"?1450:1200);
    const draw=(now:number)=>{if(!start)start=now;const p=Math.min(1,(now-start)/duration);ctx.clearRect(0,0,width,height);
      particles.forEach(part=>{const t=Math.max(0,Math.min(1,(p-part.delay)/(1-part.delay)));const ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;let px=part.sx+(part.tx-part.sx)*ease;let py=part.sy+(part.ty-part.sy)*ease+Math.sin(t*6+part.seed)*(1-t)*5;if(effect==="comet") {px=part.tx-(1-t)*35;py=part.ty+(1-t)*Math.sin(part.seed)*18;} if(effect==="stardust"){py=part.ty-(1-t)*25;}
        const alpha=t<.05? t/.05 : Math.min(1,(1-t)*3+.18);ctx.globalAlpha=alpha;ctx.fillStyle=part.color;ctx.beginPath();ctx.arc(px,py,part.size,0,Math.PI*2);ctx.fill();});
      ctx.globalAlpha=1;if(p<1)raf=requestAnimationFrame(draw);else {ctx.clearRect(0,0,width,height);setRevealed(true);}
    };raf=requestAnimationFrame(draw);return()=>cancelAnimationFrame(raf);
  },[data,dataKey,width,height,colors,density,effect,spread,points]);
  const colorStops=colors.map((color,i)=><stop key={i} offset={`${(i/(Math.max(1,colors.length-1)))*100}%`} stopColor={color}/> );
  const active=hovered!==null?points[hovered]:null;
  return <><svg className="particle-chart-series" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-label={dataKey}><defs><linearGradient id={`particle-${dataKey}-gradient`} x1="0" y1="0" x2="1" y2="0">{colorStops}</linearGradient><filter id={`particle-${dataKey}-glow`}><feGaussianBlur stdDeviation="3.5"/></filter></defs><path d={path} fill="none" stroke={stroke} strokeWidth={strokeWidth*3} opacity=".13" filter={`url(#particle-${dataKey}-glow)`}/><path d={path} fill="none" stroke={`url(#particle-${dataKey}-gradient)`} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" opacity={revealed?1:.08} />{active&&<circle cx={active.x} cy={active.y} r="5" fill="#FBF8F3" stroke={stroke} strokeWidth="2.5"/>}</svg><canvas ref={canvasRef} className="particle-chart-canvas" style={{opacity:revealed?0:1,pointerEvents:"none"}} /></>;
}
